package com.mjsharmii.artlab

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Explore
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Person
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import com.mjsharmii.artlab.data.model.ArtCollection
import com.mjsharmii.artlab.data.model.Category
import com.mjsharmii.artlab.data.model.Product
import com.mjsharmii.artlab.data.repository.ArtLabRepository
import com.mjsharmii.artlab.ui.screens.*
import com.mjsharmii.artlab.ui.theme.ArtLabTheme
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        val repository = ArtLabRepository(applicationContext)
        val deepLinkSlug = intent?.data?.lastPathSegment

        setContent {
            var isDarkTheme by remember { mutableStateOf(true) }
            var showOnboarding by remember { mutableStateOf(deepLinkSlug == null) }
            var activeTab by remember { mutableStateOf("home") }
            var selectedProduct by remember { mutableStateOf<Product?>(null) }

            val cachedProducts by repository.observeCachedProducts().collectAsState(initial = emptyList())
            val favouriteIdsList by repository.observeFavouriteIds().collectAsState(initial = emptyList())
            val recentIds by repository.observeRecentIds().collectAsState(initial = emptyList())
            val favouriteIds = remember(favouriteIdsList) { favouriteIdsList.toSet() }

            var categories by remember { mutableStateOf<List<Category>>(emptyList()) }
            var collections by remember { mutableStateOf<List<ArtCollection>>(emptyList()) }
            val scope = rememberCoroutineScope()

            LaunchedEffect(Unit) {
                val synced = repository.syncPublishedProducts()
                categories = repository.fetchCategories()
                collections = repository.fetchCollections()
                if (deepLinkSlug != null) {
                    selectedProduct = (synced + cachedProducts).find { it.slug == deepLinkSlug || it.id == deepLinkSlug }
                }
            }

            ArtLabTheme(darkTheme = isDarkTheme) {
                if (showOnboarding) {
                    OnboardingScreen(onContinue = { showOnboarding = false })
                } else if (selectedProduct != null) {
                    Scaffold { innerPadding ->
                        Box(modifier = Modifier.padding(innerPadding)) {
                            ProductDetailScreen(
                                product = selectedProduct!!,
                                isFavourite = favouriteIds.contains(selectedProduct!!.id),
                                repository = repository,
                                onToggleFavourite = {
                                    val p = selectedProduct!!
                                    scope.launch { repository.toggleFavourite(p, favouriteIds.contains(p.id)) }
                                },
                                onBack = { selectedProduct = null }
                            )
                        }
                    }
                } else {
                    Scaffold(
                        bottomBar = {
                            NavigationBar {
                                NavigationBarItem(
                                    selected = activeTab == "home",
                                    onClick = { activeTab = "home" },
                                    icon = { Icon(Icons.Default.Home, contentDescription = null) },
                                    label = { Text("Home") }
                                )
                                NavigationBarItem(
                                    selected = activeTab == "explore",
                                    onClick = { activeTab = "explore" },
                                    icon = { Icon(Icons.Default.Explore, contentDescription = null) },
                                    label = { Text("Explore") }
                                )
                                NavigationBarItem(
                                    selected = activeTab == "favourites",
                                    onClick = { activeTab = "favourites" },
                                    icon = { Icon(Icons.Default.Favorite, contentDescription = null) },
                                    label = { Text("Favourites") }
                                )
                                NavigationBarItem(
                                    selected = activeTab == "profile",
                                    onClick = { activeTab = "profile" },
                                    icon = { Icon(Icons.Default.Person, contentDescription = null) },
                                    label = { Text("Studio") }
                                )
                            }
                        }
                    ) { innerPadding ->
                        Box(modifier = Modifier.padding(innerPadding)) {
                            when (activeTab) {
                                "home" -> HomeScreen(
                                    products = cachedProducts,
                                    collections = collections,
                                    favouriteIds = favouriteIds,
                                    onToggleFavourite = { p ->
                                        scope.launch { repository.toggleFavourite(p, favouriteIds.contains(p.id)) }
                                    },
                                    onOpenProduct = { selectedProduct = it },
                                    onNavigateExplore = { activeTab = "explore" }
                                )
                                "explore" -> ExploreScreen(
                                    products = cachedProducts,
                                    categories = categories,
                                    favouriteIds = favouriteIds,
                                    onToggleFavourite = { p ->
                                        scope.launch { repository.toggleFavourite(p, favouriteIds.contains(p.id)) }
                                    },
                                    onOpenProduct = { selectedProduct = it }
                                )
                                "favourites" -> FavouritesScreen(
                                    products = cachedProducts,
                                    favouriteIds = favouriteIds,
                                    recentIds = recentIds,
                                    onToggleFavourite = { p ->
                                        scope.launch { repository.toggleFavourite(p, favouriteIds.contains(p.id)) }
                                    },
                                    onOpenProduct = { selectedProduct = it }
                                )
                                else -> ProfileSettingsScreen(
                                    isDarkTheme = isDarkTheme,
                                    onToggleTheme = { isDarkTheme = !isDarkTheme }
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
