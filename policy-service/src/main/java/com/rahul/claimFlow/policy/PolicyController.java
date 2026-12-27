package com.rahul.claimFlow.policy;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/policies")
public class PolicyController {
    private final PolicyRepository repo;

    public PolicyController(PolicyRepository repo) { this.repo = repo; }

    public record NewPolicy(@NotBlank String holderName,
                            @NotNull Policy.Type type,
                            @NotNull @Positive BigDecimal coverAmount) {}

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Policy create(@Valid @RequestBody NewPolicy r) {
        return repo.save(new Policy(r.holderName(), r.type(), r.coverAmount()));
    }

    @GetMapping
    public List<Policy> all() { return repo.findAll(); }

    @GetMapping("/{number}")
    public Policy byNumber(@PathVariable String number) {
        return repo.findByPolicyNumber(number).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Policy not found"));
    }
}