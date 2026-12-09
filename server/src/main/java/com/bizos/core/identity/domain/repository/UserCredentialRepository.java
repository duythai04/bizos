package com.bizos.core.identity.domain.repository;

import com.bizos.core.identity.domain.model.UserCredential;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserCredentialRepository
        extends JpaRepository<UserCredential, Long> {
}