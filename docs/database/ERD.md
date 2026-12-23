# Relasi data Neva Study

**Direncanakan** · [Sumber DBML](../../database/neva-study.dbml) · [Kamus](DATA-DICTIONARY.md) · [Integritas](DATABASE-RULES.md)

Satu paket dapat menerima banyak pengajuan pembayaran. Hanya satu yang boleh lunas. Sisi opsional pada produk dan paket mengikuti aturan tepat satu item. Diagram menampilkan tipe dasar, sedangkan panjang kolom dan batasan gabungan mengikuti DBML.

```mermaid
erDiagram
    files {
        bigint id PK
        varchar original_name
        varchar disk
        varchar path
        varchar mime_type
        varchar extension
        bigint size_bytes
        timestamp created_at
        timestamp updated_at
    }
    users {
        bigint id PK
        varchar name
        varchar email UK
        timestamp email_verified_at
        varchar password
        user_role role
        varchar phone
        bigint photo_file_id FK
        boolean is_active
        varchar remember_token
        text two_factor_secret
        text two_factor_recovery_codes
        timestamp two_factor_confirmed_at
        timestamp created_at
        timestamp updated_at
    }
    subjects {
        bigint id PK
        varchar name UK
        text description
        bigint image_file_id FK
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }
    course_packages {
        bigint id PK
        bigint subject_id FK
        varchar name
        text description
        bigint base_price
        int included_students
        bigint extra_student_price
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }
    course_sessions {
        bigint id PK
        bigint course_package_id FK
        bigint mentor_id FK
        int session_number
        varchar title
        datetime starts_at
        datetime ends_at
        text notes
        timestamp created_at
        timestamp updated_at
    }
    digital_products {
        bigint id PK
        bigint subject_id FK
        varchar name
        text description
        product_type type
        bigint image_file_id FK
        bigint price
        text drive_url
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }
    bank_accounts {
        bigint id PK
        varchar bank_name
        varchar account_number
        varchar account_holder
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }
    orders {
        bigint id PK
        varchar order_number UK
        bigint bank_account_id FK
        bigint course_package_id FK
        bigint digital_product_id FK
        varchar customer_name
        varchar customer_email
        varchar customer_whatsapp
        varchar item_name
        int student_count
        bigint base_price
        int included_students
        bigint extra_student_price
        bigint total_price
        bigint payment_proof_file_id FK
        bigint payment_receipt_file_id FK
        boolean delivery_enabled
        datetime payment_submitted_at
        order_status status
        datetime reviewed_at
        text rejection_reason
        varchar access_code_hash UK
        text access_code_encrypted
        timestamp created_at
        timestamp updated_at
    }
    schedule_changes {
        bigint id PK
        bigint course_session_id FK
        bigint order_id FK
        datetime old_starts_at
        datetime old_ends_at
        bigint old_mentor_id FK
        datetime new_starts_at
        datetime new_ends_at
        bigint new_mentor_id FK
        text reason
        boolean initiated_by_admin
        change_status status
        datetime reviewed_at
        text admin_notes
        timestamp created_at
        timestamp updated_at
    }
    refunds {
        bigint id PK
        bigint order_id FK
        bigint amount
        text reason
        bigint refund_proof_file_id FK
        datetime refunded_at
        timestamp created_at
        timestamp updated_at
    }
    drive_invitations {
        bigint id PK
        bigint order_id FK
        varchar invited_email
        datetime invited_at
        timestamp created_at
        timestamp updated_at
    }
    notifications {
        bigint id PK
        bigint order_id FK
        bigint course_session_id FK
        notification_channel channel
        notification_type type
        varchar recipient
        text message_encrypted
        notification_status status
        datetime scheduled_at
        datetime sent_at
        varchar provider
        varchar provider_message_id
        varchar deduplication_key UK
        int attempts
        text error_message
        timestamp created_at
        timestamp updated_at
    }
    files |o--o{ users : photo_file_id
    files |o--o{ subjects : image_file_id
    subjects ||--o{ course_packages : subject_id
    course_packages ||--o{ course_sessions : course_package_id
    users ||--o{ course_sessions : mentor_id
    subjects |o--o{ digital_products : subject_id
    files |o--o{ digital_products : image_file_id
    bank_accounts ||--o{ orders : bank_account_id
    course_packages |o--o{ orders : course_package_id
    digital_products |o--o{ orders : digital_product_id
    files ||--o{ orders : payment_proof_file_id
    files |o--o{ orders : payment_receipt_file_id
    course_sessions ||--o{ schedule_changes : course_session_id
    orders ||--o{ schedule_changes : order_id
    users ||--o{ schedule_changes : old_mentor_id
    users ||--o{ schedule_changes : new_mentor_id
    orders ||--o| refunds : order_id
    files ||--o{ refunds : refund_proof_file_id
    orders ||--o| drive_invitations : order_id
    orders ||--o{ notifications : order_id
    course_sessions |o--o{ notifications : course_session_id
```
