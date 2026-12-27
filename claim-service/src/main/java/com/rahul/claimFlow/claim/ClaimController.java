package com.rahul.claimFlow.claim;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.*;
import org.springframework.web.server.ResponseStatusException;
import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/claims")
public class ClaimController {
    private final ClaimRepository repo;
    private final RestClient policies = RestClient.create("http://localhost:8091");

    public ClaimController(ClaimRepository repo) { this.repo = repo; }

    public record NewClaim(@NotBlank String policyNumber,
                           @NotNull @Positive BigDecimal amount,
                           @NotBlank String reason) {}
    record PolicyInfo(boolean active, BigDecimal coverAmount) {}

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Claim create(@Valid @RequestBody NewClaim r) {
        PolicyInfo policy;
        try {
            policy = policies.get().uri("/api/policies/{n}", r.policyNumber())
                    .retrieve().body(PolicyInfo.class);
        } catch (HttpClientErrorException.NotFound e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Policy not found");
        }
        if (!policy.active() || r.amount().compareTo(policy.coverAmount()) > 0)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Policy inactive or amount above cover");
        if (repo.existsByPolicyNumberAndAmountAndReasonAndStatusNot(
                r.policyNumber(), r.amount(), r.reason(), Claim.Status.REJECTED))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Duplicate claim");
        Claim claim = new Claim(r.policyNumber(), r.amount(), r.reason());
        var flags = new java.util.ArrayList<String>();
        if (r.amount().multiply(BigDecimal.valueOf(2)).compareTo(policy.coverAmount()) > 0)
            flags.add("Above half of cover");
        if (repo.countByPolicyNumber(r.policyNumber()) >= 3)
            flags.add("Frequent claims on this policy");
        claim.setRiskFlags(String.join(", ", flags));
        return repo.save(claim);
    }

    @GetMapping
    public List<Claim> all() { return repo.findAll(); }

    @PatchMapping("/{id}/status")
    public Claim move(@PathVariable Long id, @RequestParam Claim.Status status) {
        Claim claim = repo.findById(id).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        try {
            claim.moveTo(status);
        } catch (IllegalStateException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, e.getMessage());
        }

        return repo.save(claim);
    }
}
