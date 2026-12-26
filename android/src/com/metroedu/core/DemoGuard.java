package com.metroedu.core;

import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.os.SystemClock;

final class DemoGuard {
    static final long INSTALL_TTL_MS = 48L * 3600_000L;
    static final long BUILD_TTL_MS = 72L * 3600_000L;
    private static final long CLOCK_TOLERANCE_MS = 600_000L;

    private static final String PREFS = "demo_guard";
    private static final String KEY_INSTALL = "install_wall_ms";
    private static final String KEY_MAX_WALL = "max_wall_ms";
    private static final String KEY_LAST_WALL = "last_wall_ms";
    private static final String KEY_LAST_ELAPSED = "last_elapsed_ms";
    private static final String KEY_TAMPERED = "tampered";

    private final SharedPreferences prefs;
    private final long buildTimeMs;
    private long installTimeMs;
    private long expiresAtMs;
    private long remainingMs;
    private boolean tampered;

    DemoGuard(Context context) {
        this.prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        this.buildTimeMs = AppBuildConfig.BUILD_TIME_MS;
        this.installTimeMs = readInstallTime(context);
        update();
    }

    private long readInstallTime(Context context) {
        long stored = prefs.getLong(KEY_INSTALL, 0L);
        long osInstall = 0L;
        try {
            PackageInfo info = context.getPackageManager()
                    .getPackageInfo(context.getPackageName(), 0);
            osInstall = info.firstInstallTime;
        } catch (PackageManager.NameNotFoundException ignored) {
        }
        long chosen;
        if (osInstall > 0L && stored > 0L) {
            chosen = Math.min(osInstall, stored);
        } else if (osInstall > 0L) {
            chosen = osInstall;
        } else if (stored > 0L) {
            chosen = stored;
        } else {
            chosen = System.currentTimeMillis();
        }
        if (stored == 0L || chosen < stored) {
            prefs.edit().putLong(KEY_INSTALL, chosen).apply();
        }
        return chosen;
    }

    synchronized void update() {
        long wall = System.currentTimeMillis();
        long elapsed = SystemClock.elapsedRealtime();
        long maxWall = prefs.getLong(KEY_MAX_WALL, 0L);
        long lastWall = prefs.getLong(KEY_LAST_WALL, 0L);
        long lastElapsed = prefs.getLong(KEY_LAST_ELAPSED, 0L);
        boolean wasTampered = prefs.getBoolean(KEY_TAMPERED, false);

        boolean clockBack = false;
        if (wall < buildTimeMs - CLOCK_TOLERANCE_MS) {
            clockBack = true;
        }
        if (maxWall > 0L && wall < maxWall - CLOCK_TOLERANCE_MS) {
            clockBack = true;
        }

        long effectiveNow = wall;
        if (lastWall > 0L && lastElapsed > 0L && elapsed >= lastElapsed) {
            long monoNow = lastWall + (elapsed - lastElapsed);
            if (monoNow > effectiveNow) {
                effectiveNow = monoNow;
            }
        }
        if (maxWall > effectiveNow) {
            effectiveNow = maxWall;
        }

        if (clockBack) {
            wasTampered = true;
        }

        SharedPreferences.Editor ed = prefs.edit();
        ed.putLong(KEY_MAX_WALL, Math.max(maxWall, effectiveNow));
        ed.putLong(KEY_LAST_WALL, effectiveNow);
        ed.putLong(KEY_LAST_ELAPSED, elapsed);
        if (wasTampered) {
            ed.putBoolean(KEY_TAMPERED, true);
        }
        ed.apply();

        this.tampered = wasTampered;
        this.expiresAtMs = Math.min(installTimeMs + INSTALL_TTL_MS, buildTimeMs + BUILD_TTL_MS);
        this.remainingMs = wasTampered ? 0L : Math.max(0L, this.expiresAtMs - effectiveNow);
    }

    synchronized boolean isTampered() {
        return tampered;
    }

    synchronized boolean isExpired() {
        return tampered || remainingMs <= 0L;
    }

    synchronized long getRemainingMs() {
        return remainingMs;
    }

    synchronized long getExpiresAtMs() {
        return expiresAtMs;
    }

    synchronized long getInstallTimeMs() {
        return installTimeMs;
    }

    long getBuildTimeMs() {
        return buildTimeMs;
    }
}
