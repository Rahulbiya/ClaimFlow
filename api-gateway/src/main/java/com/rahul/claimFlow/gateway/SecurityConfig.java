package com.rahul.claimFlow.gateway;

import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.web.SecurityFilterChain;
import java.util.*;

@Configuration
public class SecurityConfig {

    @Bean
    SecurityFilterChain security(HttpSecurity http) throws Exception {
        JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(jwt -> {
            Map<String, Object> access = jwt.getClaimAsMap("realm_access");
            List<GrantedAuthority> roles = new ArrayList<>();
            if (access != null && access.get("roles") instanceof List<?> list)
                list.forEach(r -> roles.add(new SimpleGrantedAuthority("ROLE_" + r)));
            return roles;
        });

        return http
                .csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/error").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/claims").hasRole("CUSTOMER")
                        .requestMatchers(HttpMethod.PATCH, "/api/claims/**").hasRole("OFFICER")
                        .requestMatchers(HttpMethod.GET, "/api/claims").hasRole("OFFICER")
                        .requestMatchers(HttpMethod.POST, "/api/policies").hasRole("OFFICER")
                        .anyRequest().authenticated())
                .oauth2ResourceServer(o -> o.jwt(j -> j.jwtAuthenticationConverter(converter)))
                .build();
    }
}