package com.example.database

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "medical_reports")
data class MedicalReport(
    @PrimaryKey(autoGenerate = true) val id: Int = 0,
    val createdTimestamp: Long = System.currentTimeMillis(),
    val rangeStartDateString: String, // e.g. "2026-05-25"
    val rangeEndDateString: String, // e.g. "2026-06-01"
    val adherenceRatePercentage: Double, // Compliance level logic, e.g. 85.0
    val contentMarkdown: String // The AI report summary content
)
