package com.bacapdf.app;

import android.view.Window;

import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Plugin "SystemBars" yang dipanggil dari index.html (getNativeSystemBarsPlugin).
 * Menyembunyikan status bar (jam, baterai, sinyal) dan tombol navigasi Android
 * saat mode Full Layar Terjemahan aktif.
 */
@CapacitorPlugin(name = "SystemBars")
public class SystemBarsPlugin extends Plugin {

    @PluginMethod
    public void setFullscreen(PluginCall call) {
        final boolean enabled = Boolean.TRUE.equals(call.getBoolean("enabled", false));
        getActivity().runOnUiThread(() -> {
            Window window = getActivity().getWindow();
            WindowCompat.setDecorFitsSystemWindows(window, !enabled);
            WindowInsetsControllerCompat controller =
                    WindowCompat.getInsetsController(window, window.getDecorView());
            if (controller != null) {
                if (enabled) {
                    controller.setSystemBarsBehavior(
                            WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                    controller.hide(WindowInsetsCompat.Type.systemBars());
                } else {
                    controller.show(WindowInsetsCompat.Type.systemBars());
                }
            }
            call.resolve();
        });
    }

    @PluginMethod
    public void setBarTheme(PluginCall call) {
        final boolean lightStatus = Boolean.TRUE.equals(call.getBoolean("lightStatus", false));
        final boolean lightNav = Boolean.TRUE.equals(call.getBoolean("lightNav", false));
        getActivity().runOnUiThread(() -> {
            Window window = getActivity().getWindow();
            WindowInsetsControllerCompat controller =
                    WindowCompat.getInsetsController(window, window.getDecorView());
            if (controller != null) {
                controller.setAppearanceLightStatusBars(lightStatus);
                controller.setAppearanceLightNavigationBars(lightNav);
            }
            call.resolve();
        });
    }
}
