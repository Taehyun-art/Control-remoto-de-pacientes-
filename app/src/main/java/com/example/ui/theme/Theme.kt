package com.example.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val DarkColorScheme = darkColorScheme(
    primary = ClinicalTeal,
    secondary = CoolCyan,
    tertiary = SuccessGreen,
    background = SolidBlack,
    surface = SlateGray,
    onPrimary = Color.White,
    onSecondary = Color.White,
    onBackground = ClearWhite,
    onSurface = ClearWhite,
    error = AlertRed,
    errorContainer = AlertOrange
)

private val LightColorScheme = lightColorScheme(
    primary = ClinicalTeal,
    secondary = CoolCyan,
    tertiary = SuccessGreen,
    background = ClearWhite,
    surface = Color.White,
    onPrimary = Color.White,
    onSecondary = Color.White,
    onBackground = DarkNavy,
    onSurface = DarkNavy,
    error = AlertRed,
    errorContainer = AlertOrange
)

@Composable
fun MyApplicationTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    dynamicColor: Boolean = false, // We use our professional Clinical color theme directly
    content: @Composable () -> Unit,
) {
    val colorScheme = if (darkTheme) DarkColorScheme else LightColorScheme

    MaterialTheme(
        colorScheme = colorScheme,
        typography = Typography,
        content = content
    )
}
