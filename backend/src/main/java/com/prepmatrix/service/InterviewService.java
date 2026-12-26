package com.prepmatrix.service;

import com.prepmatrix.dto.InterviewRequest;
import com.prepmatrix.model.*;
import com.prepmatrix.repository.InterviewRepository;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class InterviewService {
  private final InterviewRepository repository;

  public InterviewService(InterviewRepository repository) {
    this.repository = repository;
  }

  public List<Interview> list(UserAccount user) {
    return repository.findByOwnerIdOrderByStartsAtAsc(user.id);
  }

  @Transactional
  public Interview create(InterviewRequest r, UserAccount user) {
    if (!Set.of("Technical", "Behavioral", "Full mock").contains(r.format()))
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid interview format.");
    Interview i = new Interview();
    i.topic = r.topic();
    i.format = r.format();
    i.duration = r.duration();
    i.startsAt = r.startsAt();
    i.ownerId = user.id;
    i.room = UUID.randomUUID().toString();
    return repository.save(i);
  }

  @Transactional
  public Interview cancel(String id, UserAccount user) {
    Interview i =
        repository
            .findByIdAndOwnerId(id, user.id)
            .orElseThrow(
                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Interview not found."));
    i.status = "CANCELLED";
    return repository.save(i);
  }
}
