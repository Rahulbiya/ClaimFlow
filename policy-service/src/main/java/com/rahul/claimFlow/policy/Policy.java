package com.rahul.claimFlow.policy;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Entity
public class Policy {
    public enum Type { HEALTH, MOTOR, LIFE }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(unique = true)
    private String policyNumber;
    private String holderName;
    @Enumerated(EnumType.STRING)
    private Type type;
    private BigDecimal coverAmount;
    private LocalDate startDate;
    private LocalDate endDate;

    protected Policy() {}
    public Policy(String holderName, Type type, BigDecimal coverAmount) {
        this.policyNumber = "POL-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        this.holderName = holderName;
        this.type = type;
        this.coverAmount = coverAmount;
        this.startDate = LocalDate.now();
        this.endDate = startDate.plusYears(1).minusDays(1);
    }

    public Long getId() { return id; }
    public String getPolicyNumber() { return policyNumber; }
    public String getHolderName() { return holderName; }
    public Type getType() { return type; }
    public BigDecimal getCoverAmount() { return coverAmount; }
    public LocalDate getStartDate() { return startDate; }
    public LocalDate getEndDate() { return endDate; }
    public boolean isActive() {
        LocalDate today = LocalDate.now();
        return !today.isBefore(startDate) && !today.isAfter(endDate);
    }
}