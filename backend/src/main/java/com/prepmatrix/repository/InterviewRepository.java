package com.prepmatrix.repository;
import com.prepmatrix.model.Interview;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
public interface InterviewRepository extends JpaRepository<Interview,String> {
    List<Interview> findByOwnerIdOrderByStartsAtAsc(Long ownerId);
    Optional<Interview> findByIdAndOwnerId(String id,Long ownerId);
}
