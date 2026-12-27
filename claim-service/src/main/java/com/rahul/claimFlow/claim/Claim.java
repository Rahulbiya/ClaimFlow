package com.rahul.claimFlow.claim;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
public class Claim {
    public enum Status { SUBMITTED, UNDER_REVIEW, APPROVED, REJECTED }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String policyNumber;
    private BigDecimal amount;
    private String reason;
    private String riskFlags;
    public String getRiskFlags() { return riskFlags; }
    public void setRiskFlags(String flags) { this.riskFlags = flags; }
    @Enumerated(EnumType.STRING)
    private Status status = Status.SUBMITTED;

    protected Claim() {}
    public Claim(String policyNumber, BigDecimal amount, String reason) {
        this.policyNumber = policyNumber;
        this.amount = amount;
        this.reason = reason;
    }

    public void moveTo(Status next) {
        boolean allowed =
                (status == Status.SUBMITTED && next == Status.UNDER_REVIEW) ||
                        (status == Status.UNDER_REVIEW
                                && (next == Status.APPROVED || next == Status.REJECTED));
        if (!allowed) throw new IllegalStateException(status + " cannot become " + next);
        status = next;
    }

    public Long getId() { return id; }
    public String getPolicyNumber() { return policyNumber; }
    public BigDecimal getAmount() { return amount; }
    public String getReason() { return reason; }
    public Status getStatus() { return status; }
}