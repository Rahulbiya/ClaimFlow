package com.rahul.claimFlow.claim;

import org.springframework.data.jpa.repository.JpaRepository;
import java.math.BigDecimal;

public interface ClaimRepository extends JpaRepository<Claim, Long> {
    boolean existsByPolicyNumberAndAmountAndReasonAndStatusNot(
            String policyNumber, BigDecimal amount, String reason, Claim.Status status);
    long countByPolicyNumber(String policyNumber);
}