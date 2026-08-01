# Database Schema

This document describes collections and typical document shape.

users/{uid}
- uid: string
- email: string
- displayName: string
- role: 'participant' | 'event-coordinator' | 'admin' | 'super-admin'
- allowedEventIds: string[]
- createdAt, updatedAt

registrations/{userId}
- registrationId, userId, participantName, email, phone, college, department, selectedEventIds, paymentStatus, status, createdAt

payments/{paymentId}
- paymentId, registrationId, userId, amount, transactionId, status, screenshotUrl, createdAt

attendance/{attendanceId}
- attendanceId (attendance-{eventId}-{YYYY-MM-DD}), eventId, eventTitle, eventDate, entries: AttendanceEntry[]

certificateTemplates/{templateId}
- templateId, title, backgroundUrl, fields[], logoUrl, signatureImageUrl, createdAt

certificates/{certificateId}
- certificateId, templateId, userId, participantName, eventName, status (issued|revoked), storageUrl, verificationHash

winners/{eventId}
- eventId, published, first, second, third placements

ai_kb/{doc}
- title, content, category, tags, createdAt, updatedAt

ai_settings/main
- enabled, systemPrompt, provider, logging

Notes:
- Indexes: register indexes for createdAt on registrations and payments, and for attendance by eventId + eventDate.
