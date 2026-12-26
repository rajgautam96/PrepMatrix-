package com.prepmatrix.repository;

import com.prepmatrix.model.PracticeReport;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReportRepository extends JpaRepository<PracticeReport, String> {
  List<PracticeReport> findByOwnerIdOrderByDateDesc(Long ownerId);
}
