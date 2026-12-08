package com.bizos.shared.response;

import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class PageResponseTest {

    @Test
    void shouldCreateFirstPageResponse() {
        Page<String> page = new PageImpl<>(
                List.of("Coffee", "Tea"),
                PageRequest.of(0, 2),
                10
        );

        PageResponse<String> response = PageResponse.from(page);

        assertEquals(List.of("Coffee", "Tea"), response.content());
        assertEquals(0, response.page());
        assertEquals(2, response.size());
        assertEquals(10, response.totalElements());
        assertEquals(5, response.totalPages());

        assertTrue(response.first());
        assertFalse(response.last());
        assertTrue(response.hasNext());
        assertFalse(response.hasPrevious());
    }

    @Test
    void shouldCreateMiddlePageResponse() {
        Page<String> page = new PageImpl<>(
                List.of("Coffee", "Tea"),
                PageRequest.of(2, 2),
                10
        );

        PageResponse<String> response = PageResponse.from(page);

        assertEquals(2, response.page());
        assertFalse(response.first());
        assertFalse(response.last());
        assertTrue(response.hasNext());
        assertTrue(response.hasPrevious());
    }

    @Test
    void shouldCreateLastPageResponse() {
        Page<String> page = new PageImpl<>(
                List.of("Coffee", "Tea"),
                PageRequest.of(4, 2),
                10
        );

        PageResponse<String> response = PageResponse.from(page);

        assertEquals(4, response.page());
        assertFalse(response.first());
        assertTrue(response.last());
        assertFalse(response.hasNext());
        assertTrue(response.hasPrevious());
    }

    @Test
    void shouldCreateEmptyPageResponse() {
        Page<String> page = Page.empty(
                PageRequest.of(0, 20)
        );

        PageResponse<String> response = PageResponse.from(page);

        assertTrue(response.content().isEmpty());
        assertEquals(0, response.page());
        assertEquals(20, response.size());
        assertEquals(0, response.totalElements());
        assertEquals(0, response.totalPages());

        assertTrue(response.first());
        assertTrue(response.last());
        assertFalse(response.hasNext());
        assertFalse(response.hasPrevious());
    }

    @Test
    void shouldCreateSinglePageResponse() {
        Page<String> page = new PageImpl<>(
                List.of("Coffee", "Tea"),
                PageRequest.of(0, 20),
                2
        );

        PageResponse<String> response = PageResponse.from(page);

        assertEquals(2, response.totalElements());
        assertEquals(1, response.totalPages());

        assertTrue(response.first());
        assertTrue(response.last());
        assertFalse(response.hasNext());
        assertFalse(response.hasPrevious());
    }

    @Test
    void shouldSupportGenericData() {
        Page<Integer> page = new PageImpl<>(
                List.of(1, 2, 3),
                PageRequest.of(0, 3),
                9
        );

        PageResponse<Integer> response = PageResponse.from(page);

        assertEquals(List.of(1, 2, 3), response.content());
        assertEquals(9, response.totalElements());
        assertEquals(3, response.totalPages());
    }

    @Test
    void shouldPreventContentModification() {
        Page<String> page = new PageImpl<>(
                List.of("Coffee", "Tea")
        );

        PageResponse<String> response = PageResponse.from(page);

        assertThrows(
                UnsupportedOperationException.class,
                () -> response.content().add("Milk")
        );
    }

    @Test
    void shouldProtectContentFromExternalModification() {
        List<String> content = new ArrayList<>();
        content.add("Coffee");

        PageResponse<String> response = new PageResponse<>(
                content,
                0,
                20,
                1,
                1,
                true,
                true,
                false,
                false
        );

        content.clear();

        assertEquals(1, response.content().size());
        assertEquals("Coffee", response.content().get(0));
    }

    @Test
    void shouldCombineWithApiResponse() {
        Page<String> page = new PageImpl<>(
                List.of("Coffee", "Tea"),
                PageRequest.of(0, 2),
                10
        );

        ApiResponse<PageResponse<String>> response =
                ApiResponse.success(PageResponse.from(page));

        assertTrue(response.success());
        assertEquals("SUCCESS", response.code());
        assertNotNull(response.data());
        assertEquals(10, response.data().totalElements());
        assertEquals(5, response.data().totalPages());
    }
}