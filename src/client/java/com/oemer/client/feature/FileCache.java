package com.oemer.client.feature;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.Supplier;

/**
 * Merkt sich Ordner-Listen und Datei-Zeitstempel für kurze Zeit.
 * Vorher wurde bei jedem Bild (also 100- bis 400-mal pro Sekunde) die Festplatte gefragt – das kostet viele FPS.
 */
public final class FileCache {
	private FileCache() {
	}

	/** So lange gilt ein Ergebnis (neue Dateien tauchen spätestens danach auf). */
	private static final long TTL_MS = 1500;

	private record Entry<T>(T value, long at) {
	}

	private static final Map<Path, Entry<List<String>>> LISTS = new ConcurrentHashMap<>();
	private static final Map<Path, Entry<Long>> MODIFIED = new ConcurrentHashMap<>();

	/** Ordner-Inhalt (gecacht). */
	public static List<String> list(Path dir, Supplier<List<String>> loader) {
		long now = System.currentTimeMillis();
		Entry<List<String>> e = LISTS.get(dir);
		if (e != null && now - e.at() < TTL_MS) return e.value();
		List<String> fresh = List.copyOf(loader.get());
		LISTS.put(dir, new Entry<>(fresh, now));
		return fresh;
	}

	/** Zeitstempel der Datei in ms, -1 wenn es sie nicht gibt (gecacht). */
	public static long modified(Path file) {
		if (file == null) return -1;
		long now = System.currentTimeMillis();
		Entry<Long> e = MODIFIED.get(file);
		if (e != null && now - e.at() < TTL_MS) return e.value();
		long value;
		try {
			value = Files.isRegularFile(file) ? Files.getLastModifiedTime(file).toMillis() : -1;
		} catch (Exception ex) {
			value = -1;
		}
		MODIFIED.put(file, new Entry<>(value, now));
		return value;
	}

	public static boolean exists(Path file) {
		return modified(file) >= 0;
	}

	/** Nach Hinzufügen/Löschen sofort neu lesen. */
	public static void invalidate() {
		LISTS.clear();
		MODIFIED.clear();
	}
}
