package com.Backend.Event.Controller;

import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class UploadController {

    private final Path uploadDir;
    private static final Logger log = LoggerFactory.getLogger(UploadController.class);

    public UploadController() {
        this.uploadDir = Paths.get(System.getProperty("user.dir"), "uploads");
        try {
            Files.createDirectories(this.uploadDir);
        } catch (IOException e) {
            throw new RuntimeException("Could not create upload directory", e);
        }
    }

    @PostMapping(path = "/uploads", consumes = {"multipart/form-data"})
    public ResponseEntity<Map<String, String>> uploadFile(@RequestParam("file") MultipartFile file, HttpServletRequest request) {
        try {
            String auth = request.getHeader("Authorization");
            log.info("UploadController: Authorization header={}", auth);
            log.info("UploadController: RemoteAddr={}", request.getRemoteAddr());
        } catch (Exception ex) {
            log.warn("UploadController: failed to log request headers", ex);
        }

        if (file == null || file.isEmpty()) {
            Map<String, String> err = new HashMap<>();
            err.put("message", "File is empty");
            return ResponseEntity.badRequest().body(err);
        }

        String original = StringUtils.cleanPath(file.getOriginalFilename());
        String filename = System.currentTimeMillis() + "_" + original.replaceAll("\\s+", "_");
        Path dest = uploadDir.resolve(filename);
        try (InputStream in = file.getInputStream()) {
            Files.copy(in, dest, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            Map<String, String> err = new HashMap<>();
            err.put("message", "Failed to save file");
            return ResponseEntity.status(500).body(err);
        }

        Map<String, String> res = new HashMap<>();
        // return a relative path that the frontend can prefix with backend host
        res.put("imageUrl", "/uploads/" + filename);
        return ResponseEntity.ok(res);
    }
}
