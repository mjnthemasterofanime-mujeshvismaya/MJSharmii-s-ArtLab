package com.mjsharmii.artlab.data.repository

import android.content.Context
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.mjsharmii.artlab.BuildConfig
import com.mjsharmii.artlab.data.local.ArtLabDatabase
import com.mjsharmii.artlab.data.local.CachedProductEntity
import com.mjsharmii.artlab.data.local.LocalFavouriteEntity
import com.mjsharmii.artlab.data.local.LocalRecentlyViewedEntity
import com.mjsharmii.artlab.data.model.ArtCollection
import com.mjsharmii.artlab.data.model.Category
import com.mjsharmii.artlab.data.model.Product
import com.mjsharmii.artlab.data.model.ProductMarketplaceLink
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.tasks.await
import java.util.UUID

class ArtLabRepository(context: Context) {
    private val db = FirebaseFirestore.getInstance(BuildConfig.FIRESTORE_DATABASE_ID)
    private val auth = FirebaseAuth.getInstance()
    private val dao = ArtLabDatabase.getInstance(context).catalogDao()

    fun observeCachedProducts(): Flow<List<Product>> = dao.observeProducts().map { rows ->
        rows.map {
            Product(
                id = it.id,
                title = it.title,
                slug = it.slug,
                shortDescription = it.shortDescription,
                fullDescription = it.fullDescription,
                mainImage = it.mainImage,
                categoryName = it.categoryName,
                subcategory = it.subcategory,
                artStyle = it.artStyle,
                collectionName = it.collectionName,
                isFeatured = it.isFeatured,
                isTrending = it.isTrending,
                isNewArrival = it.isNewArrival
            )
        }
    }

    fun observeFavouriteIds(): Flow<List<String>> = dao.observeFavouriteIds()
    fun observeRecentIds(): Flow<List<String>> = dao.observeRecentIds()

    suspend fun syncPublishedProducts(): List<Product> {
        return try {
            val snap = db.collection("products")
                .whereEqualTo("status", "published")
                .limit(120)
                .get()
                .await()
            val list = snap.toObjects(Product::class.java)
            if (list.isNotEmpty()) {
                dao.upsertProducts(
                    list.map {
                        CachedProductEntity(
                            id = it.id,
                            title = it.title,
                            slug = it.slug,
                            shortDescription = it.shortDescription,
                            fullDescription = it.fullDescription,
                            mainImage = it.mainImage,
                            categoryName = it.categoryName,
                            subcategory = it.subcategory,
                            artStyle = it.artStyle,
                            collectionName = it.collectionName,
                            isFeatured = it.isFeatured,
                            isTrending = it.isTrending,
                            isNewArrival = it.isNewArrival
                        )
                    }
                )
            }
            list
        } catch (_: Exception) {
            emptyList()
        }
    }

    suspend fun fetchCategories(): List<Category> {
        return try {
            db.collection("categories")
                .whereEqualTo("isActive", true)
                .limit(50)
                .get()
                .await()
                .toObjects(Category::class.java)
                .sortedBy { it.displayOrder }
        } catch (_: Exception) {
            emptyList()
        }
    }

    suspend fun fetchCollections(): List<ArtCollection> {
        return try {
            db.collection("collections")
                .limit(50)
                .get()
                .await()
                .toObjects(ArtCollection::class.java)
        } catch (_: Exception) {
            emptyList()
        }
    }

    suspend fun fetchMarketplaceLinks(productId: String): List<ProductMarketplaceLink> {
        return try {
            db.collection("products")
                .document(productId)
                .collection("marketplace_links")
                .whereEqualTo("isVisible", true)
                .limit(20)
                .get()
                .await()
                .toObjects(ProductMarketplaceLink::class.java)
                .filter { it.availability != "unavailable" && it.productUrl.startsWith("https://") }
        } catch (_: Exception) {
            emptyList()
        }
    }

    suspend fun toggleFavourite(product: Product, currentlySaved: Boolean) {
        if (currentlySaved) {
            dao.removeFavourite(product.id)
        } else {
            dao.addFavourite(LocalFavouriteEntity(product.id, System.currentTimeMillis()))
        }
        val uid = auth.currentUser?.uid ?: return
        val favRef = db.collection("users").document(uid).collection("favourites").document(product.id)
        try {
            if (currentlySaved) {
                favRef.delete().await()
            } else {
                favRef.set(
                    mapOf(
                        "productId" to product.id,
                        "userId" to uid,
                        "productTitle" to product.title.take(140),
                        "productSlug" to product.slug.take(140),
                        "mainImage" to product.mainImage.take(600),
                        "categoryName" to product.categoryName.take(100),
                        "createdAt" to FieldValue.serverTimestamp()
                    )
                ).await()
            }
        } catch (_: Exception) {
        }
    }

    suspend fun recordProductView(productId: String) {
        dao.recordViewed(LocalRecentlyViewedEntity(productId, System.currentTimeMillis()))
        try {
            db.collection("products").document(productId)
                .update("viewCount", FieldValue.increment(1))
                .await()
        } catch (_: Exception) {
        }
    }

    suspend fun recordOutboundClick(product: Product, link: ProductMarketplaceLink) {
        val clickId = "clk_and_${UUID.randomUUID().toString().take(12)}"
        val targetUrl = link.affiliateUrl ?: link.productUrl
        try {
            db.collection("outbound_clicks").document(clickId).set(
                mapOf(
                    "id" to clickId,
                    "productId" to product.id,
                    "productTitle" to product.title.take(140),
                    "marketplaceId" to link.marketplaceId,
                    "marketplaceName" to link.marketplaceName,
                    "destinationUrl" to targetUrl.take(800),
                    "platform" to "android",
                    "clickedAt" to FieldValue.serverTimestamp()
                )
            ).await()
            db.collection("products").document(product.id)
                .update("clickCount", FieldValue.increment(1))
                .await()
        } catch (_: Exception) {
        }
    }
}
