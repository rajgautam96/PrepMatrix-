package com.prepmatrix.repository;
import com.prepmatrix.model.PracticeReport;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface ReportRepository extends JpaRepository<PracticeReport,String> {
    List<PracticeReport> findByOwnerIdOrderByDateDesc(Long ownerId);
}
