# Perubahan kecil yang dibutuhkan di backend (Spring Boot)

FE tidak akan bisa memanggil API sebelum **langkah 1 (CORS)** dilakukan. Langkah 2–4 membuat
halaman publik berfungsi penuh.

## 1. Aktifkan CORS (wajib) — `SecurityConfig.java`

Tambahkan import:

```java
import org.springframework.security.config.Customizer;
import org.springframework.http.HttpMethod;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
```

Di `securityFilterChain`, tambahkan `.cors(Customizer.withDefaults())` setelah `http`:

```java
http
    .cors(Customizer.withDefaults())
    .csrf(csrf -> csrf.disable())
    ...
```

Tambahkan bean ini di dalam class `SecurityConfig`:

```java
@Bean
public CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration config = new CorsConfiguration();
    config.setAllowedOrigins(List.of("http://localhost:5173"));
    config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
    config.setAllowedHeaders(List.of("*"));

    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", config);
    return source;
}
```

## 2. Buka endpoint baca yang dibutuhkan halaman publik — `SecurityConfig.java`

Saat ini `GET /api/ticket-types/**` butuh login, sehingga tamu tidak bisa melihat harga tiket.
Ganti blok `authorizeHttpRequests` menjadi:

```java
.authorizeHttpRequests(auth -> auth
    .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
    .requestMatchers("/api/auth/**").permitAll()
    .requestMatchers(HttpMethod.GET,
            "/api/events/**",
            "/api/ticket-types/**",
            "/api/categories").permitAll()
    .anyRequest().authenticated()
)
```

(Membatasi `/api/events/**` hanya untuk GET juga memperbaiki POST/PUT tanpa token agar
menghasilkan 401, bukan error lain.)

## 3. Endpoint kategori untuk organizer & publik — file baru

Saat ini kategori hanya ada di `/api/admin/categories` (ADMIN), padahal organizer butuh daftar
kategori untuk membuat event.

```java
package com.nexora.backend.controller;

import com.nexora.backend.dto.CategoryResponse;
import com.nexora.backend.service.CategoryService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/categories")
public class PublicCategoryController {

    private final CategoryService categoryService;

    public PublicCategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @GetMapping
    public List<CategoryResponse> getAll() {
        return categoryService.getAllCategories().stream()
                .map(c -> new CategoryResponse(c.getId(), c.getName()))
                .toList();
    }
}
```

## 4. (Disarankan) Kembalikan 403 untuk akses ditolak — `GlobalExceptionHandler.java`

`@ExceptionHandler(Exception.class)` saat ini menangkap `AccessDeniedException` dari
`@PreAuthorize` dan mengubahnya menjadi 500. Tambahkan:

```java
@ExceptionHandler(org.springframework.security.access.AccessDeniedException.class)
public ResponseEntity<Map<String, Object>> handleAccessDenied(
        org.springframework.security.access.AccessDeniedException exception
) {
    return buildResponse(HttpStatus.FORBIDDEN, "You do not have permission to perform this action");
}
```

## Catatan lain dari hasil membaca kode backend

- `GET /api/events` mengembalikan **semua** event termasuk DRAFT. FE publik memakai
  `/api/events/status/PUBLISHED` agar draft tidak tampil. Sebaiknya endpoint publik juga
  disaring di sisi backend.
- Booking dibuat dengan status `PENDING` dan belum ada endpoint pembayaran atau perubahan
  status, jadi FE hanya menampilkannya. Alur pembayaran perlu endpoint tambahan.
- Booking hanya diterima bila tanggal event **setelah hari ini** (`eventDate > hari ini`).
  FE menutup tombol pesan untuk kasus tersebut.
