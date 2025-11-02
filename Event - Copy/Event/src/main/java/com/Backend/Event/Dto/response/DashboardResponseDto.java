package com.Backend.Event.Dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardResponseDto {
    private Long totalEvents;
    private Long totalUsers;
    private Long activeEvents;
    private List<EventResponseDto> recentEvents;
    private List<UserResponseDto> recentUsers;
}
