package com.event_management.event_management_system_backend.controller;

import com.event_management.event_management_system_backend.Dto.UserDto;
import com.event_management.event_management_system_backend.Dto.UserPreferenceDto;
import com.event_management.event_management_system_backend.services.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<UserDto> getCurrentUser(Authentication authentication) {
        UserDto userDto = (UserDto) authentication.getPrincipal();
        return ResponseEntity.ok(userService.findById(userDto.getUserId()));
    }

    @GetMapping("/me/preference")
    public ResponseEntity<UserPreferenceDto> getMyPreference(Authentication authentication) {
        UserDto userDto = (UserDto) authentication.getPrincipal();
        return ResponseEntity.ok(userService.getPreference(userDto.getUserId()));
    }

    @PutMapping("/me/preference")
    public ResponseEntity<UserPreferenceDto> setMyPreference(
            Authentication authentication,
            @RequestBody UserPreferenceDto preferenceDto) {
        UserDto userDto = (UserDto) authentication.getPrincipal();
        return ResponseEntity.ok(userService.setPreference(userDto.getUserId(), preferenceDto));
    }
}
