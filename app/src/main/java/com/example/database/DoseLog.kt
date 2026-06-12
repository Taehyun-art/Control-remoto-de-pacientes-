package com.example.database

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "dose_logs")
data class DoseLog(
    @PrimaryKey(autoGenerate = true) val id: Int = 0,
    val treatmentId: Int,
    val treatmentName: String,
    val doseText: String,
    val scheduledTime: String, // e.g. "08:00", "20:00"
    val dateString: String, // e.g., "2026-06-01"
    val status: String, // "PENDING", "TAKEN", "MISSED"
    val loggedTimestamp: Long = 0L // Timestamp of when the action was recorded
)
