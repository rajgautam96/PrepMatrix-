package com.prepmatrix.repository;

import com.prepmatrix.model.AuthSession;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SessionRepository extends JpaRepository<AuthSession, String> {}
