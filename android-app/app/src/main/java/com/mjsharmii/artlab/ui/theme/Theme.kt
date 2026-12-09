package com.mjsharmii.artlab.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

val ObsidianBlack = Color(0xFF101010)
val DeepBlack = Color(0xFF080808)
val AntiqueGold = Color(0xFFC6A15B)
val ChampagneGold = Color(0xFFE7D5A7)
val Ivory = Color(0xFFF7F3EA)
val WarmLimestone = Color(0xFFEFE9DC)
val MutedCrimson = Color(0xFF7D2435)

private val ArtLabDarkColorScheme = darkColorScheme(
    primary = AntiqueGold,
    onPrimary = DeepBlack,
    secondary = ChampagneGold,
    onSecondary = ObsidianBlack,
    tertiary = MutedCrimson,
    onTertiary = Ivory,
    background = DeepBlack,
    onBackground = Ivory,
    surface = ObsidianBlack,
    onSurface = Ivory,
    surfaceVariant = Color(0xFF1A1A1A),
    onSurfaceVariant = ChampagneGold,
    outline = Color(0x33E7D5A7)
)

private val ArtLabLightColorScheme = lightColorScheme(
    primary = ObsidianBlack,
    onPrimary = Ivory,
    secondary = MutedCrimson,
    onSecondary = Ivory,
    tertiary = AntiqueGold,
    onTertiary = DeepBlack,
    background = Ivory,
    onBackground = ObsidianBlack,
    surface = Color.White,
    onSurface = ObsidianBlack,
    surfaceVariant = WarmLimestone,
    onSurfaceVariant = ObsidianBlack,
    outline = Color(0x1F101010)
)

val ArtLabTypography = Typography(
    displaySmall = TextStyle(
        fontFamily = FontFamily.Serif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 32.sp,
        lineHeight = 38.sp
    ),
    headlineMedium = TextStyle(
        fontFamily = FontFamily.Serif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 24.sp,
        lineHeight = 30.sp
    ),
    titleMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 16.sp,
        lineHeight = 22.sp
    ),
    bodyMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 14.sp,
        lineHeight = 21.sp
    ),
    labelMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Medium,
        fontSize = 12.sp,
        lineHeight = 16.sp
    )
)

@Composable
fun ArtLabTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = if (darkTheme) ArtLabDarkColorScheme else ArtLabLightColorScheme,
        typography = ArtLabTypography,
        content = content
    )
}
