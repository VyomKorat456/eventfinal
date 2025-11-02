package com.Backend.Event.Repository;

import com.Backend.Event.Model.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TicketRepository extends JpaRepository<Ticket, Long> {
    List<Ticket> findByEvent_Id(Long eventId);
    List<Ticket> findByUserEmail(String userEmail);
    List<Ticket> findByEventIdAndUserEmail(Long eventId, String userEmail);
    boolean existsByEvent_IdAndUserEmailAndTicketType(Long eventId, String userEmail, String ticketType);
}