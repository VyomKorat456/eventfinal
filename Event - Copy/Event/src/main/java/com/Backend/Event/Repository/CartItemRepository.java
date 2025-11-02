package com.Backend.Event.Repository;

import com.Backend.Event.Model.CartItem;
import com.Backend.Event.Model.Event;
import com.Backend.Event.Model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CartItemRepository extends JpaRepository<CartItem, Long> {
    List<CartItem> findByUser(User user);
    Optional<CartItem> findByUserAndEvent(User user, Event event);
}