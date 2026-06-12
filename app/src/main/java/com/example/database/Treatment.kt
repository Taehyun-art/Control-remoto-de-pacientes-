package com.example.database

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "treatments")
data class Treatment(
    @PrimaryKey(autoGenerate = true) val id: Int = 0,
    val name: String,
    val dose: String, // e.g., "1 tableta", "500 mg", "2 inhalaciones"
    val frequencyDescription: String, // e.g., "Cada 8 horas", "Una vez al día", "Cada 12 horas"
    val dailyTimes: String, // comma-separated schedule times, e.g. "08:00, 16:00, 24:00"
    val notes: String = "",
    val startDate: Long = System.currentTimeMillis(),
    val isActive: Boolean = true
)
