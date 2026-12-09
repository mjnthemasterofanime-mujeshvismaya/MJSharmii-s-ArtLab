package com.mjsharmii.artlab.data.model

data class Product(
    val id: String = "",
    val title: String = "",
    val slug: String = "",
    val shortDescription: String = "",
    val fullDescription: String = "",
    val mainImage: String = "",
    val galleryImages: List<String> = emptyList(),
    val categoryId: String = "",
    val categoryName: String = "",
    val subcategory: String = "",
    val artGenre: String = "",
    val artStyle: String = "",
    val colorPalette: List<String> = emptyList(),
    val tags: List<String> = emptyList(),
    val collectionId: String = "",
    val collectionName: String = "",
    val status: String = "published",
    val availability: String = "available",
    val isFeatured: Boolean = false,
    val isTrending: Boolean = false,
    val isNewArrival: Boolean = false
)

data class Category(
    val id: String = "",
    val name: String = "",
    val slug: String = "",
    val description: String = "",
    val subcategories: List<String> = emptyList(),
    val displayOrder: Int = 0,
    val isActive: Boolean = true
)

data class ArtCollection(
    val id: String = "",
    val title: String = "",
    val slug: String = "",
    val description: String = "",
    val coverImage: String = "",
    val productCount: Int = 0,
    val isFeatured: Boolean = false
)

data class ProductMarketplaceLink(
    val id: String = "",
    val productId: String = "",
    val marketplaceId: String = "",
    val marketplaceName: String = "",
    val marketplaceType: String = "storefront",
    val productUrl: String = "",
    val availability: String = "available",
    val displayPrice: Double? = null,
    val currency: String = "USD",
    val affiliateUrl: String? = null,
    val isVisible: Boolean = true
)
