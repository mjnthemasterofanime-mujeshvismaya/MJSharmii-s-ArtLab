package com.mjsharmii.artlab.ui.screens

import android.Manifest
import android.content.Intent
import android.net.Uri
import android.os.Build
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.FavoriteBorder
import androidx.compose.material.icons.filled.OpenInNew
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import coil.compose.AsyncImage
import com.google.firebase.auth.FirebaseAuth
import com.mjsharmii.artlab.R
import com.mjsharmii.artlab.data.model.ArtCollection
import com.mjsharmii.artlab.data.model.Category
import com.mjsharmii.artlab.data.model.Product
import com.mjsharmii.artlab.data.model.ProductMarketplaceLink
import com.mjsharmii.artlab.data.repository.ArtLabRepository
import kotlinx.coroutines.launch

@Composable
fun OnboardingScreen(onContinue: () -> Unit) {
    Surface(modifier = Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.background) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(28.dp),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Spacer(modifier = Modifier.height(16.dp))
            Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
                Image(
                    painter = painterResource(id = R.drawable.ic_artlab_logo),
                    contentDescription = "MJSharmii's ArtLab Logo",
                    contentScale = ContentScale.Crop,
                    modifier = Modifier
                        .size(84.dp)
                        .clip(RoundedCornerShape(22.dp))
                )
                Text(
                    text = "MJSHARMII'S ARTLAB",
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.primary
                )
                Text(
                    text = "Discover Art Beyond Imagination.",
                    style = MaterialTheme.typography.displaySmall,
                    color = MaterialTheme.colorScheme.onBackground
                )
                Text(
                    text = "Where Imagination Becomes Art.",
                    style = MaterialTheme.typography.headlineMedium,
                    fontStyle = FontStyle.Italic,
                    color = MaterialTheme.colorScheme.secondary
                )
                Text(
                    text = "Explore original artwork, illustrated merchandise, and curated collections. Select your preferred partner marketplace to order physical editions directly.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onBackground.copy(alpha = 0.78f)
                )
            }
            Button(
                onClick = onContinue,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp)
            ) {
                Text("Explore Catalogue")
            }
        }
    }
}

@Composable
fun ProductShowcaseCard(
    product: Product,
    isFavourite: Boolean,
    onToggleFavourite: () -> Unit,
    onOpenProduct: () -> Unit
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clickable { onOpenProduct() },
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
    ) {
        Column {
            AsyncImage(
                model = product.mainImage,
                contentDescription = product.title,
                contentScale = ContentScale.Crop,
                modifier = Modifier
                    .fillMaxWidth()
                    .aspectRatio(4f / 3f)
            )
            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(
                    text = "${product.categoryName} · ${product.subcategory}",
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.primary,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Text(
                    text = product.title,
                    style = MaterialTheme.typography.titleMedium,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Text(
                    text = product.shortDescription,
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.72f),
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis
                )
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "View Destinations",
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.primary
                    )
                    IconButton(onClick = onToggleFavourite) {
                        Icon(
                            imageVector = if (isFavourite) Icons.Default.Favorite else Icons.Default.FavoriteBorder,
                            contentDescription = "Toggle Favourite",
                            tint = if (isFavourite) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurface
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun HomeScreen(
    products: List<Product>,
    collections: List<ArtCollection>,
    favouriteIds: Set<String>,
    onToggleFavourite: (Product) -> Unit,
    onOpenProduct: (Product) -> Unit,
    onNavigateExplore: () -> Unit
) {
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(20.dp)
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    text = "Where Imagination Becomes Art.",
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.primary
                )
                Text(
                    text = "Discover Art Beyond Imagination.",
                    style = MaterialTheme.typography.displaySmall
                )
                Text(
                    text = "Curated showcase of original illustrations and merchandise across partner storefronts.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onBackground.copy(alpha = 0.75f)
                )
                Spacer(modifier = Modifier.height(6.dp))
                Button(onClick = onNavigateExplore) {
                    Text("Explore All Designs")
                }
            }
        }

        if (collections.isNotEmpty()) {
            item {
                Text(text = "Popular Collections", style = MaterialTheme.typography.headlineMedium)
                Spacer(modifier = Modifier.height(10.dp))
                LazyRow(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    items(collections, key = { it.id }) { col ->
                        Card(
                            modifier = Modifier.width(200.dp),
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                        ) {
                            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                Text(text = col.title, style = MaterialTheme.typography.titleMedium, maxLines = 1)
                                Text(
                                    text = col.description,
                                    style = MaterialTheme.typography.bodyMedium,
                                    maxLines = 2,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                        }
                    }
                }
            }
        }

        item {
            Text(text = "Featured & Trending Designs", style = MaterialTheme.typography.headlineMedium)
        }

        items(products, key = { it.id }) { product ->
            ProductShowcaseCard(
                product = product,
                isFavourite = favouriteIds.contains(product.id),
                onToggleFavourite = { onToggleFavourite(product) },
                onOpenProduct = { onOpenProduct(product) }
            )
        }
    }
}

@Composable
fun ExploreScreen(
    products: List<Product>,
    categories: List<Category>,
    favouriteIds: Set<String>,
    onToggleFavourite: (Product) -> Unit,
    onOpenProduct: (Product) -> Unit
) {
    var searchQuery by remember { mutableStateOf("") }
    var selectedCategory by remember { mutableStateOf("") }

    val filtered = remember(products, searchQuery, selectedCategory) {
        products.filter { p ->
            val matchesQuery = searchQuery.isBlank() ||
                p.title.contains(searchQuery, ignoreCase = true) ||
                p.tags.any { it.contains(searchQuery, ignoreCase = true) }
            val matchesCat = selectedCategory.isBlank() || p.categoryId == selectedCategory
            matchesQuery && matchesCat
        }
    }

    Column(modifier = Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        OutlinedTextField(
            value = searchQuery,
            onValueChange = { searchQuery = it },
            modifier = Modifier.fillMaxWidth(),
            leadingIcon = { Icon(Icons.Default.Search, contentDescription = null) },
            placeholder = { Text("Search artwork, stickers, dragons...") },
            singleLine = true
        )

        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            item {
                FilterChip(
                    selected = selectedCategory.isBlank(),
                    onClick = { selectedCategory = "" },
                    label = { Text("All") }
                )
            }
            items(categories, key = { it.id }) { cat ->
                FilterChip(
                    selected = selectedCategory == cat.id,
                    onClick = { selectedCategory = if (selectedCategory == cat.id) "" else cat.id },
                    label = { Text(cat.name) }
                )
            }
        }

        LazyVerticalGrid(
            columns = GridCells.Adaptive(minSize = 260.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
            horizontalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            items(filtered, key = { it.id }) { product ->
                ProductShowcaseCard(
                    product = product,
                    isFavourite = favouriteIds.contains(product.id),
                    onToggleFavourite = { onToggleFavourite(product) },
                    onOpenProduct = { onOpenProduct(product) }
                )
            }
        }
    }
}

@Composable
fun ProductDetailScreen(
    product: Product,
    isFavourite: Boolean,
    repository: ArtLabRepository,
    onToggleFavourite: () -> Unit,
    onBack: () -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var links by remember { mutableStateOf<List<ProductMarketplaceLink>>(emptyList()) }
    var loadingLinks by remember { mutableStateOf(true) }

    LaunchedEffect(product.id) {
        repository.recordProductView(product.id)
        links = repository.fetchMarketplaceLinks(product.id)
        loadingLinks = false
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                TextButton(onClick = onBack) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("Back")
                }
                IconButton(onClick = onToggleFavourite) {
                    Icon(
                        imageVector = if (isFavourite) Icons.Default.Favorite else Icons.Default.FavoriteBorder,
                        contentDescription = "Save Favourite",
                        tint = if (isFavourite) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onBackground
                    )
                }
            }
        }

        item {
            AsyncImage(
                model = product.mainImage,
                contentDescription = product.title,
                contentScale = ContentScale.Crop,
                modifier = Modifier
                    .fillMaxWidth()
                    .aspectRatio(4f / 3f)
            )
            Spacer(modifier = Modifier.height(6.dp))
            Text(
                text = "Presented for visual discovery only. No digital downloads.",
                style = MaterialTheme.typography.labelMedium,
                color = MaterialTheme.colorScheme.onBackground.copy(alpha = 0.6f)
            )
        }

        item {
            Text(
                text = "${product.categoryName} · ${product.subcategory} · ${product.collectionName}",
                style = MaterialTheme.typography.labelMedium,
                color = MaterialTheme.colorScheme.primary
            )
            Spacer(modifier = Modifier.height(6.dp))
            Text(text = product.title, style = MaterialTheme.typography.displaySmall)
            Spacer(modifier = Modifier.height(8.dp))
            Text(text = product.fullDescription.ifBlank { product.shortDescription }, style = MaterialTheme.typography.bodyMedium)
        }

        // Choose Your Shopping Destination (External Marketplace Redirection Only)
        item {
            Card(
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.45f)),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(
                        text = "Choose Your Shopping Destination",
                        style = MaterialTheme.typography.headlineMedium
                    )
                    if (loadingLinks) {
                        CircularProgressIndicator(modifier = Modifier.size(24.dp))
                    } else if (links.isEmpty()) {
                        Text(
                            text = "Verified external listing links for this artwork are currently being prepared by the studio administrator.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.72f)
                        )
                    } else {
                        links.forEach { link ->
                            val destinationUrl = link.affiliateUrl ?: link.productUrl
                            val label = if (link.marketplaceType == "discovery") {
                                "View on ${link.marketplaceName}"
                            } else {
                                "Buy on ${link.marketplaceName}"
                            }
                            Button(
                                onClick = {
                                    if (destinationUrl.startsWith("https://")) {
                                        scope.launch { repository.recordOutboundClick(product, link) }
                                        val intent = Intent(Intent.ACTION_VIEW, Uri.parse(destinationUrl))
                                        context.startActivity(intent)
                                    }
                                },
                                modifier = Modifier.fillMaxWidth().height(48.dp)
                            ) {
                                Text(label)
                                Spacer(modifier = Modifier.width(8.dp))
                                Icon(Icons.Default.OpenInNew, contentDescription = null, modifier = Modifier.size(16.dp))
                            }
                        }
                    }
                    Text(
                        text = "Purchases, shipping, and returns are completed directly on the selected external marketplace.",
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.65f)
                    )
                }
            }
        }
    }
}

@Composable
fun FavouritesScreen(
    products: List<Product>,
    favouriteIds: Set<String>,
    recentIds: List<String>,
    onToggleFavourite: (Product) -> Unit,
    onOpenProduct: (Product) -> Unit
) {
    val favProducts = products.filter { favouriteIds.contains(it.id) }
    val recentProducts = recentIds.mapNotNull { id -> products.find { it.id == id } }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Text(text = "Saved Favourites", style = MaterialTheme.typography.headlineMedium)
        }
        if (favProducts.isEmpty()) {
            item {
                Text(
                    text = "No saved designs yet. Tap the heart icon on any artwork to save it locally and sync when signed in.",
                    style = MaterialTheme.typography.bodyMedium
                )
            }
        } else {
            items(favProducts, key = { it.id }) { p ->
                ProductShowcaseCard(
                    product = p,
                    isFavourite = true,
                    onToggleFavourite = { onToggleFavourite(p) },
                    onOpenProduct = { onOpenProduct(p) }
                )
            }
        }

        if (recentProducts.isNotEmpty()) {
            item {
                Spacer(modifier = Modifier.height(10.dp))
                Text(text = "Recently Viewed", style = MaterialTheme.typography.headlineMedium)
            }
            items(recentProducts, key = { "recent_${it.id}" }) { p ->
                ProductShowcaseCard(
                    product = p,
                    isFavourite = favouriteIds.contains(p.id),
                    onToggleFavourite = { onToggleFavourite(p) },
                    onOpenProduct = { onOpenProduct(p) }
                )
            }
        }
    }
}

@Composable
fun ProfileSettingsScreen(
    isDarkTheme: Boolean,
    onToggleTheme: () -> Unit
) {
    val currentUser = FirebaseAuth.getInstance().currentUser
    val notificationLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Text(text = "Studio Profile & Settings", style = MaterialTheme.typography.headlineMedium)
        }

        item {
            Card(border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(
                        text = currentUser?.email ?: "Guest Browsing Mode (No account required)",
                        style = MaterialTheme.typography.titleMedium
                    )
                    Text(
                        text = "Favourites and recently viewed designs remain cached offline on your device.",
                        style = MaterialTheme.typography.bodyMedium
                    )
                }
            }
        }

        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("Dark Mode (Obsidian & Antique Gold)", style = MaterialTheme.typography.bodyMedium)
                Switch(checked = isDarkTheme, onCheckedChange = { onToggleTheme() })
            }
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            item {
                Button(
                    onClick = { notificationLauncher.launch(Manifest.permission.POST_NOTIFICATIONS) },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text("Enable Release Notifications")
                }
            }
        }

        item {
            Card(border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("About MJSharmii's ArtLab", style = MaterialTheme.typography.titleMedium)
                    Text(
                        "Founded by M.J. Mujesh Dharshan. Where Imagination Becomes Art. All artwork images are presented for product discovery only; external orders are fulfilled directly on partner marketplaces.",
                        style = MaterialTheme.typography.bodyMedium
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    Text("Privacy & Marketplace Policy", style = MaterialTheme.typography.titleMedium)
                    Text(
                        "Redbubble, Etsy, and Pinterest are independent third-party platforms. ArtLab never processes internal payments or digital artwork downloads.",
                        style = MaterialTheme.typography.bodyMedium
                    )
                }
            }
        }
    }
}
