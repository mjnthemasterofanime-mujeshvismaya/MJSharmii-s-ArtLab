package com.mjsharmii.artlab.data.local

import android.content.Context
import androidx.room.Dao
import androidx.room.Database
import androidx.room.Entity
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.PrimaryKey
import androidx.room.Query
import androidx.room.Room
import androidx.room.RoomDatabase
import kotlinx.coroutines.flow.Flow

@Entity(tableName = "cached_products")
data class CachedProductEntity(
    @PrimaryKey val id: String,
    val title: String,
    val slug: String,
    val shortDescription: String,
    val fullDescription: String,
    val mainImage: String,
    val categoryName: String,
    val subcategory: String,
    val artStyle: String,
    val collectionName: String,
    val isFeatured: Boolean,
    val isTrending: Boolean,
    val isNewArrival: Boolean
)

@Entity(tableName = "local_favourites")
data class LocalFavouriteEntity(
    @PrimaryKey val productId: String,
    val savedAtMillis: Long
)

@Entity(tableName = "recently_viewed")
data class LocalRecentlyViewedEntity(
    @PrimaryKey val productId: String,
    val viewedAtMillis: Long
)

@Dao
interface CatalogCacheDao {
    @Query("SELECT * FROM cached_products")
    fun observeProducts(): Flow<List<CachedProductEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertProducts(items: List<CachedProductEntity>)

    @Query("SELECT productId FROM local_favourites")
    fun observeFavouriteIds(): Flow<List<String>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun addFavourite(item: LocalFavouriteEntity)

    @Query("DELETE FROM local_favourites WHERE productId = :productId")
    suspend fun removeFavourite(productId: String)

    @Query("SELECT productId FROM recently_viewed ORDER BY viewedAtMillis DESC LIMIT 12")
    fun observeRecentIds(): Flow<List<String>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun recordViewed(item: LocalRecentlyViewedEntity)
}

@Database(
    entities = [CachedProductEntity::class, LocalFavouriteEntity::class, LocalRecentlyViewedEntity::class],
    version = 1,
    exportSchema = false
)
abstract class ArtLabDatabase : RoomDatabase() {
    abstract fun catalogDao(): CatalogCacheDao

    companion object {
        @Volatile
        private var INSTANCE: ArtLabDatabase? = null

        fun getInstance(context: Context): ArtLabDatabase {
            return INSTANCE ?: synchronized(this) {
                INSTANCE ?: Room.databaseBuilder(
                    context.applicationContext,
                    ArtLabDatabase::class.java,
                    "mjsharmii_artlab_cache.db"
                ).build().also { INSTANCE = it }
            }
        }
    }
}
