package com.example.database

import androidx.room.*
import kotlinx.coroutines.flow.Flow

@Dao
interface AppDao {
    // Treatments
    @Query("SELECT * FROM treatments ORDER BY id DESC")
    fun getAllTreatments(): Flow<List<Treatment>>

    @Query("SELECT * FROM treatments WHERE isActive = 1")
    suspend fun getActiveTreatmentsSync(): List<Treatment>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertTreatment(treatment: Treatment): Long

    @Update
    suspend fun updateTreatment(treatment: Treatment)

    @Delete
    suspend fun deleteTreatment(treatment: Treatment)

    @Query("SELECT * FROM treatments WHERE id = :id")
    suspend fun getTreatmentById(id: Int): Treatment?

    // Dose Logs
    @Query("SELECT * FROM dose_logs WHERE dateString = :date ORDER BY scheduledTime ASC")
    fun getDoseLogsByDate(date: String): Flow<List<DoseLog>>

    @Query("SELECT * FROM dose_logs WHERE dateString = :date ORDER BY scheduledTime ASC")
    suspend fun getDoseLogsByDateSync(date: String): List<DoseLog>

    @Query("SELECT * FROM dose_logs ORDER BY loggedTimestamp DESC")
    fun getAllDoseLogs(): Flow<List<DoseLog>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertDoseLog(doseLog: DoseLog): Long

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertDoseLogs(doseLogs: List<DoseLog>)

    @Query("UPDATE dose_logs SET status = :status, loggedTimestamp = :timestamp WHERE id = :id")
    suspend fun updateDoseLogStatus(id: Int, status: String, timestamp: Long)

    @Query("DELETE FROM dose_logs WHERE treatmentId = :treatmentId")
    suspend fun deleteDoseLogsForTreatment(treatmentId: Int)

    @Query("SELECT COUNT(*) FROM dose_logs WHERE dateString = :date")
    suspend fun getDoseCountForDate(date: String): Int

    // Medical Reports
    @Query("SELECT * FROM medical_reports ORDER BY createdTimestamp DESC")
    fun getAllMedicalReports(): Flow<List<MedicalReport>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertMedicalReport(report: MedicalReport): Long

    @Query("DELETE FROM medical_reports WHERE id = :id")
    suspend fun deleteMedicalReport(id: Int)
}
