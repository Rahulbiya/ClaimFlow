package com.rahul.claimFlow.claim;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class ClaimServiceApplication {

	public static void main(String[] args) {
		java.util.TimeZone.setDefault(
				java.util.TimeZone.getTimeZone("Asia/Kolkata"));
		SpringApplication.run(ClaimServiceApplication.class, args);
	}
}
