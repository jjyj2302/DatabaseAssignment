package com.event_management.event_management_system_backend.services;

import com.event_management.event_management_system_backend.Dto.CredentialsDto;
import com.event_management.event_management_system_backend.Dto.SignUpDto;
import com.event_management.event_management_system_backend.Dto.UserDto;
import com.event_management.event_management_system_backend.Dto.UserPreferenceDto;
import com.event_management.event_management_system_backend.exception.AppException;
import com.event_management.event_management_system_backend.model.User;
import com.event_management.event_management_system_backend.model.UserPreference;
import com.event_management.event_management_system_backend.repositories.UserRepository;
import com.event_management.event_management_system_backend.repositories.UserPreferenceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.CharBuffer;

@RequiredArgsConstructor
@Service
public class UserService {

    private final UserRepository userRepository;
    private final UserPreferenceRepository userPreferenceRepository;
    private final PasswordEncoder passwordEncoder;

    public UserDto login(CredentialsDto credentialsDto) {
        User user = userRepository.findByUsername(credentialsDto.getUsername())
                .orElseThrow(() -> new AppException("Unknown user", HttpStatus.NOT_FOUND));

        if (passwordEncoder.matches(CharBuffer.wrap(credentialsDto.getPassword()), user.getPassword())) {
            return toUserDto(user);
        }

        throw new AppException("Invalid password", HttpStatus.BAD_REQUEST);
    }

    @Transactional
    public UserDto register(SignUpDto signUpDto) {
        if (userRepository.existsByUsername(signUpDto.getUsername())) {
            throw new AppException("Username already exists", HttpStatus.BAD_REQUEST);
        }

        User user = new User();
        user.setName(signUpDto.getName());
        user.setUsername(signUpDto.getUsername());
        user.setPassword(passwordEncoder.encode(CharBuffer.wrap(signUpDto.getPassword())));
        user.setEmail(signUpDto.getEmail());
        user.setGender(signUpDto.getGender());
        user.setLocation(signUpDto.getLocation());
        user.setAge(signUpDto.getAge());

        User savedUser = userRepository.save(user);
        return toUserDto(savedUser);
    }

    public UserDto findByUsername(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new AppException("Unknown user", HttpStatus.NOT_FOUND));
        return toUserDto(user);
    }

    public UserDto findById(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException("User not found", HttpStatus.NOT_FOUND));
        return toUserDto(user);
    }

    @Transactional
    public UserPreferenceDto setPreference(Long userId, UserPreferenceDto dto) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException("User not found", HttpStatus.NOT_FOUND));

        UserPreference preference = user.getPreference();
        if (preference == null) {
            preference = new UserPreference();
            preference.setUser(user);
        }

        preference.setPreferredCategory(dto.getPreferredCategory());
        preference.setPreferredRegion(dto.getPreferredRegion());
        preference.setMinBudget(dto.getMinBudget());
        preference.setMaxBudget(dto.getMaxBudget());

        UserPreference saved = userPreferenceRepository.save(preference);
        return toPreferenceDto(saved);
    }

    public UserPreferenceDto getPreference(Long userId) {
        UserPreference preference = userPreferenceRepository.findByUserUserId(userId)
                .orElseThrow(() -> new AppException("Preference not found", HttpStatus.NOT_FOUND));
        return toPreferenceDto(preference);
    }

    private UserDto toUserDto(User user) {
        return UserDto.builder()
                .userId(user.getUserId())
                .name(user.getName())
                .username(user.getUsername())
                .email(user.getEmail())
                .gender(user.getGender())
                .location(user.getLocation())
                .age(user.getAge())
                .role(user.getRole())
                .build();
    }

    private UserPreferenceDto toPreferenceDto(UserPreference pref) {
        return UserPreferenceDto.builder()
                .preferenceId(pref.getPreferenceId())
                .userId(pref.getUser().getUserId())
                .preferredCategory(pref.getPreferredCategory())
                .preferredRegion(pref.getPreferredRegion())
                .minBudget(pref.getMinBudget())
                .maxBudget(pref.getMaxBudget())
                .build();
    }
}
