package com.Backend.Event.Service;

import com.Backend.Event.Model.User;
import java.util.List;

public interface AdminUserService {
    List<User> getAllUsers();
    User updateUser(Long id, User user);
    void deleteUser(Long id);
}