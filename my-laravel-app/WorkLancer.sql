-- MySQL dump 10.13  Distrib 8.0.46, for Linux (x86_64)
--
-- Host: localhost    Database: WorkLancer
-- ------------------------------------------------------
-- Server version	8.0.46-0ubuntu0.24.04.5

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `cache`
--

DROP TABLE IF EXISTS `cache`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache` (
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` mediumtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` int NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache`
--

LOCK TABLES `cache` WRITE;
/*!40000 ALTER TABLE `cache` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cache_locks`
--

DROP TABLE IF EXISTS `cache_locks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache_locks` (
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `owner` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` int NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_locks_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache_locks`
--

LOCK TABLES `cache_locks` WRITE;
/*!40000 ALTER TABLE `cache_locks` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache_locks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,'Web Development','2026-05-05 05:06:56','2026-05-05 05:06:56'),(2,'UI / UX Design','2026-05-05 05:06:56','2026-05-05 05:06:56'),(3,'Mobile Development','2026-05-05 05:06:56','2026-05-05 05:06:56'),(4,'Database & Backend','2026-05-05 05:06:56','2026-05-05 05:06:56'),(5,'DevOps & Hosting','2026-05-05 05:06:56','2026-05-05 05:06:56'),(6,'Software Development','2026-05-05 05:06:56','2026-05-05 05:06:56'),(7,'Digital Marketing','2026-05-05 05:06:56','2026-05-05 05:06:56'),(8,'Content & Writing','2026-05-05 05:06:56','2026-05-05 05:06:56'),(9,'Multimedia & Design','2026-05-05 05:06:56','2026-05-05 05:06:56'),(10,'Cybersecurity','2026-05-05 05:06:56','2026-05-05 05:06:56'),(11,'Web Development','2026-05-05 05:08:12','2026-05-05 05:08:12'),(12,'UI / UX Design','2026-05-05 05:08:12','2026-05-05 05:08:12'),(13,'Mobile Development','2026-05-05 05:08:12','2026-05-05 05:08:12'),(14,'Database & Backend','2026-05-05 05:08:12','2026-05-05 05:08:12'),(15,'DevOps & Hosting','2026-05-05 05:08:12','2026-05-05 05:08:12'),(16,'Software Development','2026-05-05 05:08:12','2026-05-05 05:08:12'),(17,'Digital Marketing','2026-05-05 05:08:12','2026-05-05 05:08:12'),(18,'Content & Writing','2026-05-05 05:08:12','2026-05-05 05:08:12'),(19,'Multimedia & Design','2026-05-05 05:08:12','2026-05-05 05:08:12'),(20,'Cybersecurity','2026-05-05 05:08:12','2026-05-05 05:08:12');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `contracts`
--

DROP TABLE IF EXISTS `contracts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `contracts` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `project_id` bigint unsigned NOT NULL,
  `client_id` bigint unsigned NOT NULL,
  `freelancer_id` bigint unsigned NOT NULL,
  `agreed_price` decimal(15,2) NOT NULL,
  `status` enum('pending','active','funded','submitted','completed','cancelled') COLLATE utf8mb4_unicode_ci DEFAULT 'pending',
  `payment_status` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'unpaid',
  `stripe_checkout_session_id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `contracts_project_id_foreign` (`project_id`),
  KEY `contracts_client_id_foreign` (`client_id`),
  KEY `contracts_freelancer_id_foreign` (`freelancer_id`),
  CONSTRAINT `contracts_client_id_foreign` FOREIGN KEY (`client_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `contracts_freelancer_id_foreign` FOREIGN KEY (`freelancer_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `contracts_project_id_foreign` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `contracts`
--

LOCK TABLES `contracts` WRITE;
/*!40000 ALTER TABLE `contracts` DISABLE KEYS */;
INSERT INTO `contracts` VALUES (1,4,5,7,20.00,'cancelled','unpaid',NULL,'2026-05-14','2026-05-27','2026-05-13 07:40:05','2026-05-13 07:40:20'),(2,4,5,7,20.00,'active','unpaid',NULL,'2026-05-14','2026-05-29','2026-05-13 07:45:41','2026-05-13 07:45:47'),(3,4,5,7,20.00,'cancelled','unpaid',NULL,'2026-05-14','2026-06-06','2026-05-13 07:46:12','2026-05-13 07:46:17'),(4,4,5,7,20.00,'active','unpaid',NULL,'2026-05-14','2026-06-22','2026-05-13 07:49:37','2026-05-13 07:49:53'),(5,4,5,7,20.00,'active','unpaid','cs_test_a1Aojox8BvcZ8krOUKfNIqPpjmmIbxcWSIeuqXFpEXhlFtoUqZiHfZAN4q','2027-12-12',NULL,'2026-05-16 06:13:09','2026-05-16 06:52:22'),(6,16,2,6,200.00,'active','unpaid','cs_test_a0qnP8wqOFBkwvERLQFRdN09tiHyl65Gingx2R7mdEElrCY7SWrgNLULab','2026-11-19','2026-11-21','2026-11-17 09:30:43','2026-11-17 09:38:25'),(7,14,5,4,13.00,'active','unpaid',NULL,'2026-11-18','2026-11-30','2026-11-18 12:28:50','2026-11-18 12:28:55'),(8,6,5,6,5.00,'active','unpaid',NULL,'2026-11-18','2026-11-25','2026-11-18 12:36:57','2026-11-18 12:37:07'),(9,17,2,5,50.00,'active','unpaid','cs_test_a0f1ULEyloEFAyhnnwP7QE9d8PUDQgrBytaBgDMz6FfLkryYaedexRxVME','2006-10-20','2009-10-02','2026-11-23 13:42:11','2026-11-23 13:42:41');
/*!40000 ALTER TABLE `contracts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `conversations`
--

DROP TABLE IF EXISTS `conversations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `conversations` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `project_id` bigint unsigned DEFAULT NULL,
  `client_id` bigint unsigned NOT NULL,
  `freelancer_id` bigint unsigned NOT NULL,
  `type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'direct',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_client_freelancer` (`client_id`,`freelancer_id`),
  KEY `conversations_project_id_foreign` (`project_id`),
  KEY `conversations_freelancer_id_foreign` (`freelancer_id`),
  CONSTRAINT `conversations_client_id_foreign` FOREIGN KEY (`client_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `conversations_freelancer_id_foreign` FOREIGN KEY (`freelancer_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `conversations_project_id_foreign` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `conversations`
--

LOCK TABLES `conversations` WRITE;
/*!40000 ALTER TABLE `conversations` DISABLE KEYS */;
INSERT INTO `conversations` VALUES (1,6,5,7,'project_chat','2026-05-12 09:23:55','2026-05-12 09:23:55'),(3,16,2,6,'project_chat','2026-10-07 12:31:24','2026-10-07 12:31:24'),(4,14,5,6,'project_chat','2026-11-18 12:20:19','2026-11-18 12:20:19'),(6,14,5,4,'project_chat','2026-11-18 12:27:21','2026-11-18 12:27:21'),(11,17,2,5,'project_chat','2026-11-23 13:39:11','2026-11-23 13:39:11'),(14,1,2,3,'project_chat','2026-11-23 15:47:52','2026-11-23 15:47:52');
/*!40000 ALTER TABLE `conversations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `escrow_payments`
--

DROP TABLE IF EXISTS `escrow_payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `escrow_payments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `contract_id` bigint unsigned NOT NULL,
  `client_id` bigint unsigned NOT NULL,
  `freelancer_id` bigint unsigned NOT NULL,
  `amount` decimal(15,2) NOT NULL,
  `platform_fee` decimal(15,2) NOT NULL DEFAULT '0.00',
  `net_amount` decimal(15,2) NOT NULL,
  `stripe_payment_intent_id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `stripe_checkout_session_id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('pending','held','released','refunded','disputed') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `held_at` timestamp NULL DEFAULT NULL,
  `released_at` timestamp NULL DEFAULT NULL,
  `refunded_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `escrow_payments_stripe_payment_intent_id_unique` (`stripe_payment_intent_id`),
  UNIQUE KEY `escrow_payments_stripe_checkout_session_id_unique` (`stripe_checkout_session_id`),
  KEY `escrow_payments_client_id_foreign` (`client_id`),
  KEY `escrow_payments_freelancer_id_foreign` (`freelancer_id`),
  KEY `escrow_payments_contract_id_status_index` (`contract_id`,`status`),
  KEY `escrow_payments_stripe_payment_intent_id_index` (`stripe_payment_intent_id`),
  CONSTRAINT `escrow_payments_client_id_foreign` FOREIGN KEY (`client_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `escrow_payments_contract_id_foreign` FOREIGN KEY (`contract_id`) REFERENCES `contracts` (`id`) ON DELETE CASCADE,
  CONSTRAINT `escrow_payments_freelancer_id_foreign` FOREIGN KEY (`freelancer_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `escrow_payments`
--

LOCK TABLES `escrow_payments` WRITE;
/*!40000 ALTER TABLE `escrow_payments` DISABLE KEYS */;
INSERT INTO `escrow_payments` VALUES (1,5,5,7,20.00,0.00,20.00,NULL,'cs_test_a1Aojox8BvcZ8krOUKfNIqPpjmmIbxcWSIeuqXFpEXhlFtoUqZiHfZAN4q','pending',NULL,NULL,NULL,'2026-05-16 06:52:22','2026-05-16 06:52:22'),(2,6,2,6,200.00,0.00,200.00,NULL,'cs_test_a0TZCNRpaKFZ9Ku8XStBLoXoLpr50WTC7lSzzcqe5NnzVofVU3NWbtFedp','pending',NULL,NULL,NULL,'2026-11-17 09:31:21','2026-11-17 09:31:21'),(3,6,2,6,200.00,0.00,200.00,NULL,'cs_test_a0qnP8wqOFBkwvERLQFRdN09tiHyl65Gingx2R7mdEElrCY7SWrgNLULab','pending',NULL,NULL,NULL,'2026-11-17 09:38:25','2026-11-17 09:38:25'),(4,9,2,5,50.00,0.00,50.00,NULL,'cs_test_a0f1ULEyloEFAyhnnwP7QE9d8PUDQgrBytaBgDMz6FfLkryYaedexRxVME','pending',NULL,NULL,NULL,'2026-11-23 13:42:41','2026-11-23 13:42:41');
/*!40000 ALTER TABLE `escrow_payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `failed_jobs`
--

DROP TABLE IF EXISTS `failed_jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `failed_jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `uuid` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `connection` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `queue` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `exception` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `failed_jobs`
--

LOCK TABLES `failed_jobs` WRITE;
/*!40000 ALTER TABLE `failed_jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `failed_jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `job_batches`
--

DROP TABLE IF EXISTS `job_batches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `job_batches` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `total_jobs` int NOT NULL,
  `pending_jobs` int NOT NULL,
  `failed_jobs` int NOT NULL,
  `failed_job_ids` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `options` mediumtext COLLATE utf8mb4_unicode_ci,
  `cancelled_at` int DEFAULT NULL,
  `created_at` int NOT NULL,
  `finished_at` int DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `job_batches`
--

LOCK TABLES `job_batches` WRITE;
/*!40000 ALTER TABLE `job_batches` DISABLE KEYS */;
/*!40000 ALTER TABLE `job_batches` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jobs`
--

DROP TABLE IF EXISTS `jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `queue` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `attempts` tinyint unsigned NOT NULL,
  `reserved_at` int unsigned DEFAULT NULL,
  `available_at` int unsigned NOT NULL,
  `created_at` int unsigned NOT NULL,
  PRIMARY KEY (`id`),
  KEY `jobs_queue_index` (`queue`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jobs`
--

LOCK TABLES `jobs` WRITE;
/*!40000 ALTER TABLE `jobs` DISABLE KEYS */;
INSERT INTO `jobs` VALUES (1,'default','{\"uuid\":\"d02a03e4-766a-4603-bee3-a318a6380706\",\"displayName\":\"App\\\\Mail\\\\UserVerifiedMail\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":null,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":null,\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"Illuminate\\\\Mail\\\\SendQueuedMailable\",\"command\":\"O:34:\\\"Illuminate\\\\Mail\\\\SendQueuedMailable\\\":17:{s:8:\\\"mailable\\\";O:25:\\\"App\\\\Mail\\\\UserVerifiedMail\\\":22:{s:6:\\\"locale\\\";N;s:4:\\\"from\\\";a:0:{}s:2:\\\"to\\\";a:1:{i:0;a:2:{s:4:\\\"name\\\";N;s:7:\\\"address\\\";s:22:\\\"baoubbousimo@gmail.com\\\";}}s:2:\\\"cc\\\";a:0:{}s:3:\\\"bcc\\\";a:0:{}s:7:\\\"replyTo\\\";a:0:{}s:7:\\\"subject\\\";N;s:8:\\\"markdown\\\";N;s:7:\\\"\\u0000*\\u0000html\\\";N;s:4:\\\"view\\\";N;s:8:\\\"textView\\\";N;s:8:\\\"viewData\\\";a:0:{}s:11:\\\"attachments\\\";a:0:{}s:14:\\\"rawAttachments\\\";a:0:{}s:15:\\\"diskAttachments\\\";a:0:{}s:7:\\\"\\u0000*\\u0000tags\\\";a:0:{}s:11:\\\"\\u0000*\\u0000metadata\\\";a:0:{}s:9:\\\"callbacks\\\";a:0:{}s:5:\\\"theme\\\";N;s:6:\\\"mailer\\\";s:4:\\\"smtp\\\";s:29:\\\"\\u0000*\\u0000assertionableRenderStrings\\\";N;s:4:\\\"user\\\";O:15:\\\"App\\\\Models\\\\User\\\":36:{s:13:\\\"\\u0000*\\u0000connection\\\";s:5:\\\"mysql\\\";s:8:\\\"\\u0000*\\u0000table\\\";s:5:\\\"users\\\";s:13:\\\"\\u0000*\\u0000primaryKey\\\";s:2:\\\"id\\\";s:10:\\\"\\u0000*\\u0000keyType\\\";s:3:\\\"int\\\";s:12:\\\"incrementing\\\";b:1;s:7:\\\"\\u0000*\\u0000with\\\";a:0:{}s:12:\\\"\\u0000*\\u0000withCount\\\";a:0:{}s:19:\\\"preventsLazyLoading\\\";b:0;s:10:\\\"\\u0000*\\u0000perPage\\\";i:15;s:6:\\\"exists\\\";b:1;s:18:\\\"wasRecentlyCreated\\\";b:0;s:28:\\\"\\u0000*\\u0000escapeWhenCastingToString\\\";b:0;s:13:\\\"\\u0000*\\u0000attributes\\\";a:17:{s:2:\\\"id\\\";i:4;s:9:\\\"name_user\\\";s:5:\\\"Simo_\\\";s:4:\\\"name\\\";s:4:\\\"simo\\\";s:9:\\\"last_name\\\";s:8:\\\"baoubbou\\\";s:5:\\\"email\\\";s:22:\\\"baoubbousimo@gmail.com\\\";s:8:\\\"typeUser\\\";s:10:\\\"freelancer\\\";s:8:\\\"verified\\\";s:3:\\\"YES\\\";s:14:\\\"specialization\\\";s:15:\\\"Web Development\\\";s:8:\\\"jobTitle\\\";s:13:\\\"Cybersecurity\\\";s:3:\\\"bio\\\";s:31:\\\"askygiywgiyci hsuweiuwudysxhuxn\\\";s:6:\\\"skills\\\";s:46:\\\"[\\\"Customer Service\\\",\\\"Programming Development\\\"]\\\";s:7:\\\"profile\\\";N;s:17:\\\"email_verified_at\\\";N;s:8:\\\"password\\\";s:60:\\\"$2y$12$9Q.ecm7h9CcpVyxsaPQw4.G5oNG7xUnXwVexwm35IJOq5dZFhiYJq\\\";s:14:\\\"remember_token\\\";N;s:10:\\\"created_at\\\";s:19:\\\"2026-05-07 08:11:04\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-07 08:24:04\\\";}s:11:\\\"\\u0000*\\u0000original\\\";a:17:{s:2:\\\"id\\\";i:4;s:9:\\\"name_user\\\";s:5:\\\"Simo_\\\";s:4:\\\"name\\\";s:4:\\\"simo\\\";s:9:\\\"last_name\\\";s:8:\\\"baoubbou\\\";s:5:\\\"email\\\";s:22:\\\"baoubbousimo@gmail.com\\\";s:8:\\\"typeUser\\\";s:10:\\\"freelancer\\\";s:8:\\\"verified\\\";s:3:\\\"YES\\\";s:14:\\\"specialization\\\";s:15:\\\"Web Development\\\";s:8:\\\"jobTitle\\\";s:13:\\\"Cybersecurity\\\";s:3:\\\"bio\\\";s:31:\\\"askygiywgiyci hsuweiuwudysxhuxn\\\";s:6:\\\"skills\\\";s:46:\\\"[\\\"Customer Service\\\",\\\"Programming Development\\\"]\\\";s:7:\\\"profile\\\";N;s:17:\\\"email_verified_at\\\";N;s:8:\\\"password\\\";s:60:\\\"$2y$12$9Q.ecm7h9CcpVyxsaPQw4.G5oNG7xUnXwVexwm35IJOq5dZFhiYJq\\\";s:14:\\\"remember_token\\\";N;s:10:\\\"created_at\\\";s:19:\\\"2026-05-07 08:11:04\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-07 08:24:04\\\";}s:10:\\\"\\u0000*\\u0000changes\\\";a:2:{s:8:\\\"verified\\\";s:3:\\\"YES\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-07 08:24:04\\\";}s:11:\\\"\\u0000*\\u0000previous\\\";a:2:{s:8:\\\"verified\\\";s:7:\\\"PENDING\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-07 08:18:50\\\";}s:8:\\\"\\u0000*\\u0000casts\\\";a:2:{s:17:\\\"email_verified_at\\\";s:8:\\\"datetime\\\";s:8:\\\"password\\\";s:6:\\\"hashed\\\";}s:17:\\\"\\u0000*\\u0000classCastCache\\\";a:0:{}s:21:\\\"\\u0000*\\u0000attributeCastCache\\\";a:0:{}s:13:\\\"\\u0000*\\u0000dateFormat\\\";N;s:10:\\\"\\u0000*\\u0000appends\\\";a:1:{i:0;s:14:\\\"average_rating\\\";}s:19:\\\"\\u0000*\\u0000dispatchesEvents\\\";a:0:{}s:14:\\\"\\u0000*\\u0000observables\\\";a:0:{}s:12:\\\"\\u0000*\\u0000relations\\\";a:0:{}s:10:\\\"\\u0000*\\u0000touches\\\";a:0:{}s:27:\\\"\\u0000*\\u0000relationAutoloadCallback\\\";N;s:26:\\\"\\u0000*\\u0000relationAutoloadContext\\\";N;s:10:\\\"timestamps\\\";b:1;s:13:\\\"usesUniqueIds\\\";b:0;s:9:\\\"\\u0000*\\u0000hidden\\\";a:2:{i:0;s:8:\\\"password\\\";i:1;s:14:\\\"remember_token\\\";}s:10:\\\"\\u0000*\\u0000visible\\\";a:0:{}s:11:\\\"\\u0000*\\u0000fillable\\\";a:7:{i:0;s:9:\\\"name_user\\\";i:1;s:4:\\\"name\\\";i:2;s:9:\\\"last_name\\\";i:3;s:5:\\\"email\\\";i:4;s:8:\\\"password\\\";i:5;s:8:\\\"typeUser\\\";i:6;s:8:\\\"verified\\\";}s:10:\\\"\\u0000*\\u0000guarded\\\";a:1:{i:0;s:1:\\\"*\\\";}s:19:\\\"\\u0000*\\u0000authPasswordName\\\";s:8:\\\"password\\\";s:20:\\\"\\u0000*\\u0000rememberTokenName\\\";s:14:\\\"remember_token\\\";s:14:\\\"\\u0000*\\u0000accessToken\\\";N;}}s:5:\\\"tries\\\";N;s:7:\\\"timeout\\\";N;s:13:\\\"maxExceptions\\\";N;s:17:\\\"shouldBeEncrypted\\\";b:0;s:10:\\\"connection\\\";N;s:5:\\\"queue\\\";N;s:12:\\\"messageGroup\\\";N;s:12:\\\"deduplicator\\\";N;s:5:\\\"delay\\\";O:25:\\\"Illuminate\\\\Support\\\\Carbon\\\":3:{s:4:\\\"date\\\";s:26:\\\"2026-05-07 08:26:04.516964\\\";s:13:\\\"timezone_type\\\";i:3;s:8:\\\"timezone\\\";s:3:\\\"UTC\\\";}s:11:\\\"afterCommit\\\";N;s:10:\\\"middleware\\\";a:0:{}s:7:\\\"chained\\\";a:0:{}s:15:\\\"chainConnection\\\";N;s:10:\\\"chainQueue\\\";N;s:19:\\\"chainCatchCallbacks\\\";N;s:3:\\\"job\\\";N;}\",\"batchId\":null},\"createdAt\":1778142244,\"delay\":120}',0,NULL,1778142364,1778142244),(2,'default','{\"uuid\":\"83a4eaf0-841b-4cb3-a437-8fd93048fd21\",\"displayName\":\"App\\\\Mail\\\\UserVerifiedMail\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":null,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":null,\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"Illuminate\\\\Mail\\\\SendQueuedMailable\",\"command\":\"O:34:\\\"Illuminate\\\\Mail\\\\SendQueuedMailable\\\":17:{s:8:\\\"mailable\\\";O:25:\\\"App\\\\Mail\\\\UserVerifiedMail\\\":22:{s:6:\\\"locale\\\";N;s:4:\\\"from\\\";a:0:{}s:2:\\\"to\\\";a:1:{i:0;a:2:{s:4:\\\"name\\\";N;s:7:\\\"address\\\";s:16:\\\"khalid@gmail.com\\\";}}s:2:\\\"cc\\\";a:0:{}s:3:\\\"bcc\\\";a:0:{}s:7:\\\"replyTo\\\";a:0:{}s:7:\\\"subject\\\";N;s:8:\\\"markdown\\\";N;s:7:\\\"\\u0000*\\u0000html\\\";N;s:4:\\\"view\\\";N;s:8:\\\"textView\\\";N;s:8:\\\"viewData\\\";a:0:{}s:11:\\\"attachments\\\";a:0:{}s:14:\\\"rawAttachments\\\";a:0:{}s:15:\\\"diskAttachments\\\";a:0:{}s:7:\\\"\\u0000*\\u0000tags\\\";a:0:{}s:11:\\\"\\u0000*\\u0000metadata\\\";a:0:{}s:9:\\\"callbacks\\\";a:0:{}s:5:\\\"theme\\\";N;s:6:\\\"mailer\\\";s:4:\\\"smtp\\\";s:29:\\\"\\u0000*\\u0000assertionableRenderStrings\\\";N;s:4:\\\"user\\\";O:15:\\\"App\\\\Models\\\\User\\\":36:{s:13:\\\"\\u0000*\\u0000connection\\\";s:5:\\\"mysql\\\";s:8:\\\"\\u0000*\\u0000table\\\";s:5:\\\"users\\\";s:13:\\\"\\u0000*\\u0000primaryKey\\\";s:2:\\\"id\\\";s:10:\\\"\\u0000*\\u0000keyType\\\";s:3:\\\"int\\\";s:12:\\\"incrementing\\\";b:1;s:7:\\\"\\u0000*\\u0000with\\\";a:0:{}s:12:\\\"\\u0000*\\u0000withCount\\\";a:0:{}s:19:\\\"preventsLazyLoading\\\";b:0;s:10:\\\"\\u0000*\\u0000perPage\\\";i:15;s:6:\\\"exists\\\";b:1;s:18:\\\"wasRecentlyCreated\\\";b:0;s:28:\\\"\\u0000*\\u0000escapeWhenCastingToString\\\";b:0;s:13:\\\"\\u0000*\\u0000attributes\\\";a:17:{s:2:\\\"id\\\";i:5;s:9:\\\"name_user\\\";s:7:\\\"Khalid_\\\";s:4:\\\"name\\\";s:6:\\\"khalid\\\";s:9:\\\"last_name\\\";s:9:\\\"benbaaddi\\\";s:5:\\\"email\\\";s:16:\\\"khalid@gmail.com\\\";s:8:\\\"typeUser\\\";s:10:\\\"freelancer\\\";s:8:\\\"verified\\\";s:3:\\\"YES\\\";s:14:\\\"specialization\\\";s:18:\\\"Database & Backend\\\";s:8:\\\"jobTitle\\\";s:23:\\\"full stack devloppement\\\";s:3:\\\"bio\\\";s:17:\\\"xsywefiudhscohfec\\\";s:6:\\\"skills\\\";s:27:\\\"[\\\"HTML\\\",\\\"CSS\\\",\\\"JavaScript\\\"]\\\";s:7:\\\"profile\\\";N;s:17:\\\"email_verified_at\\\";N;s:8:\\\"password\\\";s:60:\\\"$2y$12$mhW9QnqiiFJOUTaBgLixgOrF0rZXZ3OTdQcNS.zmrUpw9.aZNX7RO\\\";s:14:\\\"remember_token\\\";N;s:10:\\\"created_at\\\";s:19:\\\"2026-05-07 08:29:31\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-07 09:11:33\\\";}s:11:\\\"\\u0000*\\u0000original\\\";a:17:{s:2:\\\"id\\\";i:5;s:9:\\\"name_user\\\";s:7:\\\"Khalid_\\\";s:4:\\\"name\\\";s:6:\\\"khalid\\\";s:9:\\\"last_name\\\";s:9:\\\"benbaaddi\\\";s:5:\\\"email\\\";s:16:\\\"khalid@gmail.com\\\";s:8:\\\"typeUser\\\";s:10:\\\"freelancer\\\";s:8:\\\"verified\\\";s:3:\\\"YES\\\";s:14:\\\"specialization\\\";s:18:\\\"Database & Backend\\\";s:8:\\\"jobTitle\\\";s:23:\\\"full stack devloppement\\\";s:3:\\\"bio\\\";s:17:\\\"xsywefiudhscohfec\\\";s:6:\\\"skills\\\";s:27:\\\"[\\\"HTML\\\",\\\"CSS\\\",\\\"JavaScript\\\"]\\\";s:7:\\\"profile\\\";N;s:17:\\\"email_verified_at\\\";N;s:8:\\\"password\\\";s:60:\\\"$2y$12$mhW9QnqiiFJOUTaBgLixgOrF0rZXZ3OTdQcNS.zmrUpw9.aZNX7RO\\\";s:14:\\\"remember_token\\\";N;s:10:\\\"created_at\\\";s:19:\\\"2026-05-07 08:29:31\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-07 09:11:33\\\";}s:10:\\\"\\u0000*\\u0000changes\\\";a:2:{s:8:\\\"verified\\\";s:3:\\\"YES\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-07 09:11:33\\\";}s:11:\\\"\\u0000*\\u0000previous\\\";a:2:{s:8:\\\"verified\\\";s:7:\\\"PENDING\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-07 09:10:14\\\";}s:8:\\\"\\u0000*\\u0000casts\\\";a:2:{s:17:\\\"email_verified_at\\\";s:8:\\\"datetime\\\";s:8:\\\"password\\\";s:6:\\\"hashed\\\";}s:17:\\\"\\u0000*\\u0000classCastCache\\\";a:0:{}s:21:\\\"\\u0000*\\u0000attributeCastCache\\\";a:0:{}s:13:\\\"\\u0000*\\u0000dateFormat\\\";N;s:10:\\\"\\u0000*\\u0000appends\\\";a:1:{i:0;s:14:\\\"average_rating\\\";}s:19:\\\"\\u0000*\\u0000dispatchesEvents\\\";a:0:{}s:14:\\\"\\u0000*\\u0000observables\\\";a:0:{}s:12:\\\"\\u0000*\\u0000relations\\\";a:0:{}s:10:\\\"\\u0000*\\u0000touches\\\";a:0:{}s:27:\\\"\\u0000*\\u0000relationAutoloadCallback\\\";N;s:26:\\\"\\u0000*\\u0000relationAutoloadContext\\\";N;s:10:\\\"timestamps\\\";b:1;s:13:\\\"usesUniqueIds\\\";b:0;s:9:\\\"\\u0000*\\u0000hidden\\\";a:2:{i:0;s:8:\\\"password\\\";i:1;s:14:\\\"remember_token\\\";}s:10:\\\"\\u0000*\\u0000visible\\\";a:0:{}s:11:\\\"\\u0000*\\u0000fillable\\\";a:7:{i:0;s:9:\\\"name_user\\\";i:1;s:4:\\\"name\\\";i:2;s:9:\\\"last_name\\\";i:3;s:5:\\\"email\\\";i:4;s:8:\\\"password\\\";i:5;s:8:\\\"typeUser\\\";i:6;s:8:\\\"verified\\\";}s:10:\\\"\\u0000*\\u0000guarded\\\";a:1:{i:0;s:1:\\\"*\\\";}s:19:\\\"\\u0000*\\u0000authPasswordName\\\";s:8:\\\"password\\\";s:20:\\\"\\u0000*\\u0000rememberTokenName\\\";s:14:\\\"remember_token\\\";s:14:\\\"\\u0000*\\u0000accessToken\\\";N;}}s:5:\\\"tries\\\";N;s:7:\\\"timeout\\\";N;s:13:\\\"maxExceptions\\\";N;s:17:\\\"shouldBeEncrypted\\\";b:0;s:10:\\\"connection\\\";N;s:5:\\\"queue\\\";N;s:12:\\\"messageGroup\\\";N;s:12:\\\"deduplicator\\\";N;s:5:\\\"delay\\\";O:25:\\\"Illuminate\\\\Support\\\\Carbon\\\":3:{s:4:\\\"date\\\";s:26:\\\"2026-05-07 09:13:33.044600\\\";s:13:\\\"timezone_type\\\";i:3;s:8:\\\"timezone\\\";s:3:\\\"UTC\\\";}s:11:\\\"afterCommit\\\";N;s:10:\\\"middleware\\\";a:0:{}s:7:\\\"chained\\\";a:0:{}s:15:\\\"chainConnection\\\";N;s:10:\\\"chainQueue\\\";N;s:19:\\\"chainCatchCallbacks\\\";N;s:3:\\\"job\\\";N;}\",\"batchId\":null},\"createdAt\":1778145093,\"delay\":120}',0,NULL,1778145213,1778145093),(3,'default','{\"uuid\":\"62865e12-18c6-4410-a536-282a042948db\",\"displayName\":\"App\\\\Mail\\\\UserVerifiedMail\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":null,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":null,\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"Illuminate\\\\Mail\\\\SendQueuedMailable\",\"command\":\"O:34:\\\"Illuminate\\\\Mail\\\\SendQueuedMailable\\\":17:{s:8:\\\"mailable\\\";O:25:\\\"App\\\\Mail\\\\UserVerifiedMail\\\":22:{s:6:\\\"locale\\\";N;s:4:\\\"from\\\";a:0:{}s:2:\\\"to\\\";a:1:{i:0;a:2:{s:4:\\\"name\\\";N;s:7:\\\"address\\\";s:16:\\\"khalid@gmail.com\\\";}}s:2:\\\"cc\\\";a:0:{}s:3:\\\"bcc\\\";a:0:{}s:7:\\\"replyTo\\\";a:0:{}s:7:\\\"subject\\\";N;s:8:\\\"markdown\\\";N;s:7:\\\"\\u0000*\\u0000html\\\";N;s:4:\\\"view\\\";N;s:8:\\\"textView\\\";N;s:8:\\\"viewData\\\";a:0:{}s:11:\\\"attachments\\\";a:0:{}s:14:\\\"rawAttachments\\\";a:0:{}s:15:\\\"diskAttachments\\\";a:0:{}s:7:\\\"\\u0000*\\u0000tags\\\";a:0:{}s:11:\\\"\\u0000*\\u0000metadata\\\";a:0:{}s:9:\\\"callbacks\\\";a:0:{}s:5:\\\"theme\\\";N;s:6:\\\"mailer\\\";s:4:\\\"smtp\\\";s:29:\\\"\\u0000*\\u0000assertionableRenderStrings\\\";N;s:4:\\\"user\\\";O:15:\\\"App\\\\Models\\\\User\\\":36:{s:13:\\\"\\u0000*\\u0000connection\\\";s:5:\\\"mysql\\\";s:8:\\\"\\u0000*\\u0000table\\\";s:5:\\\"users\\\";s:13:\\\"\\u0000*\\u0000primaryKey\\\";s:2:\\\"id\\\";s:10:\\\"\\u0000*\\u0000keyType\\\";s:3:\\\"int\\\";s:12:\\\"incrementing\\\";b:1;s:7:\\\"\\u0000*\\u0000with\\\";a:0:{}s:12:\\\"\\u0000*\\u0000withCount\\\";a:0:{}s:19:\\\"preventsLazyLoading\\\";b:0;s:10:\\\"\\u0000*\\u0000perPage\\\";i:15;s:6:\\\"exists\\\";b:1;s:18:\\\"wasRecentlyCreated\\\";b:0;s:28:\\\"\\u0000*\\u0000escapeWhenCastingToString\\\";b:0;s:13:\\\"\\u0000*\\u0000attributes\\\";a:17:{s:2:\\\"id\\\";i:5;s:9:\\\"name_user\\\";s:7:\\\"Khalid_\\\";s:4:\\\"name\\\";s:6:\\\"khalid\\\";s:9:\\\"last_name\\\";s:9:\\\"benbaaddi\\\";s:5:\\\"email\\\";s:16:\\\"khalid@gmail.com\\\";s:8:\\\"typeUser\\\";s:10:\\\"freelancer\\\";s:8:\\\"verified\\\";s:3:\\\"YES\\\";s:14:\\\"specialization\\\";s:17:\\\"Digital Marketing\\\";s:8:\\\"jobTitle\\\";s:23:\\\"full stack devloppement\\\";s:3:\\\"bio\\\";s:324:\\\"I’m a passionate and experienced developer working as an independent freelancer. I specialize in building modern, scalable, and user-focused web applications, from concept to production. I help clients turn ideas into real, high-quality digital products with clean code, smart architecture, and strong attention to detail.\\\";s:6:\\\"skills\\\";s:78:\\\"[\\\"HTML\\\",\\\"CSS\\\",\\\"JavaScript\\\",\\\"RESTful APIs\\\",\\\"React.js\\\",\\\"PHP\\\",\\\"Node.js\\\",\\\"Vue.js\\\"]\\\";s:7:\\\"profile\\\";N;s:17:\\\"email_verified_at\\\";N;s:8:\\\"password\\\";s:60:\\\"$2y$12$mhW9QnqiiFJOUTaBgLixgOrF0rZXZ3OTdQcNS.zmrUpw9.aZNX7RO\\\";s:14:\\\"remember_token\\\";N;s:10:\\\"created_at\\\";s:19:\\\"2026-05-07 08:29:31\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-09 06:37:29\\\";}s:11:\\\"\\u0000*\\u0000original\\\";a:17:{s:2:\\\"id\\\";i:5;s:9:\\\"name_user\\\";s:7:\\\"Khalid_\\\";s:4:\\\"name\\\";s:6:\\\"khalid\\\";s:9:\\\"last_name\\\";s:9:\\\"benbaaddi\\\";s:5:\\\"email\\\";s:16:\\\"khalid@gmail.com\\\";s:8:\\\"typeUser\\\";s:10:\\\"freelancer\\\";s:8:\\\"verified\\\";s:3:\\\"YES\\\";s:14:\\\"specialization\\\";s:17:\\\"Digital Marketing\\\";s:8:\\\"jobTitle\\\";s:23:\\\"full stack devloppement\\\";s:3:\\\"bio\\\";s:324:\\\"I’m a passionate and experienced developer working as an independent freelancer. I specialize in building modern, scalable, and user-focused web applications, from concept to production. I help clients turn ideas into real, high-quality digital products with clean code, smart architecture, and strong attention to detail.\\\";s:6:\\\"skills\\\";s:78:\\\"[\\\"HTML\\\",\\\"CSS\\\",\\\"JavaScript\\\",\\\"RESTful APIs\\\",\\\"React.js\\\",\\\"PHP\\\",\\\"Node.js\\\",\\\"Vue.js\\\"]\\\";s:7:\\\"profile\\\";N;s:17:\\\"email_verified_at\\\";N;s:8:\\\"password\\\";s:60:\\\"$2y$12$mhW9QnqiiFJOUTaBgLixgOrF0rZXZ3OTdQcNS.zmrUpw9.aZNX7RO\\\";s:14:\\\"remember_token\\\";N;s:10:\\\"created_at\\\";s:19:\\\"2026-05-07 08:29:31\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-09 06:37:29\\\";}s:10:\\\"\\u0000*\\u0000changes\\\";a:2:{s:8:\\\"typeUser\\\";s:10:\\\"freelancer\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-09 06:37:29\\\";}s:11:\\\"\\u0000*\\u0000previous\\\";a:2:{s:8:\\\"typeUser\\\";s:6:\\\"client\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-09 06:36:31\\\";}s:8:\\\"\\u0000*\\u0000casts\\\";a:2:{s:17:\\\"email_verified_at\\\";s:8:\\\"datetime\\\";s:8:\\\"password\\\";s:6:\\\"hashed\\\";}s:17:\\\"\\u0000*\\u0000classCastCache\\\";a:0:{}s:21:\\\"\\u0000*\\u0000attributeCastCache\\\";a:0:{}s:13:\\\"\\u0000*\\u0000dateFormat\\\";N;s:10:\\\"\\u0000*\\u0000appends\\\";a:1:{i:0;s:14:\\\"average_rating\\\";}s:19:\\\"\\u0000*\\u0000dispatchesEvents\\\";a:0:{}s:14:\\\"\\u0000*\\u0000observables\\\";a:0:{}s:12:\\\"\\u0000*\\u0000relations\\\";a:0:{}s:10:\\\"\\u0000*\\u0000touches\\\";a:0:{}s:27:\\\"\\u0000*\\u0000relationAutoloadCallback\\\";N;s:26:\\\"\\u0000*\\u0000relationAutoloadContext\\\";N;s:10:\\\"timestamps\\\";b:1;s:13:\\\"usesUniqueIds\\\";b:0;s:9:\\\"\\u0000*\\u0000hidden\\\";a:2:{i:0;s:8:\\\"password\\\";i:1;s:14:\\\"remember_token\\\";}s:10:\\\"\\u0000*\\u0000visible\\\";a:0:{}s:11:\\\"\\u0000*\\u0000fillable\\\";a:7:{i:0;s:9:\\\"name_user\\\";i:1;s:4:\\\"name\\\";i:2;s:9:\\\"last_name\\\";i:3;s:5:\\\"email\\\";i:4;s:8:\\\"password\\\";i:5;s:8:\\\"typeUser\\\";i:6;s:8:\\\"verified\\\";}s:10:\\\"\\u0000*\\u0000guarded\\\";a:1:{i:0;s:1:\\\"*\\\";}s:19:\\\"\\u0000*\\u0000authPasswordName\\\";s:8:\\\"password\\\";s:20:\\\"\\u0000*\\u0000rememberTokenName\\\";s:14:\\\"remember_token\\\";s:14:\\\"\\u0000*\\u0000accessToken\\\";N;}}s:5:\\\"tries\\\";N;s:7:\\\"timeout\\\";N;s:13:\\\"maxExceptions\\\";N;s:17:\\\"shouldBeEncrypted\\\";b:0;s:10:\\\"connection\\\";N;s:5:\\\"queue\\\";N;s:12:\\\"messageGroup\\\";N;s:12:\\\"deduplicator\\\";N;s:5:\\\"delay\\\";O:25:\\\"Illuminate\\\\Support\\\\Carbon\\\":3:{s:4:\\\"date\\\";s:26:\\\"2026-05-09 06:39:29.266359\\\";s:13:\\\"timezone_type\\\";i:3;s:8:\\\"timezone\\\";s:3:\\\"UTC\\\";}s:11:\\\"afterCommit\\\";N;s:10:\\\"middleware\\\";a:0:{}s:7:\\\"chained\\\";a:0:{}s:15:\\\"chainConnection\\\";N;s:10:\\\"chainQueue\\\";N;s:19:\\\"chainCatchCallbacks\\\";N;s:3:\\\"job\\\";N;}\",\"batchId\":null},\"createdAt\":1778308649,\"delay\":120}',0,NULL,1778308769,1778308649),(4,'default','{\"uuid\":\"91997a90-f1e8-47d6-96bd-2d0e3dc3678d\",\"displayName\":\"App\\\\Mail\\\\UserVerifiedMail\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":null,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":null,\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"Illuminate\\\\Mail\\\\SendQueuedMailable\",\"command\":\"O:34:\\\"Illuminate\\\\Mail\\\\SendQueuedMailable\\\":17:{s:8:\\\"mailable\\\";O:25:\\\"App\\\\Mail\\\\UserVerifiedMail\\\":22:{s:6:\\\"locale\\\";N;s:4:\\\"from\\\";a:0:{}s:2:\\\"to\\\";a:1:{i:0;a:2:{s:4:\\\"name\\\";N;s:7:\\\"address\\\";s:16:\\\"khalid@gmail.com\\\";}}s:2:\\\"cc\\\";a:0:{}s:3:\\\"bcc\\\";a:0:{}s:7:\\\"replyTo\\\";a:0:{}s:7:\\\"subject\\\";N;s:8:\\\"markdown\\\";N;s:7:\\\"\\u0000*\\u0000html\\\";N;s:4:\\\"view\\\";N;s:8:\\\"textView\\\";N;s:8:\\\"viewData\\\";a:0:{}s:11:\\\"attachments\\\";a:0:{}s:14:\\\"rawAttachments\\\";a:0:{}s:15:\\\"diskAttachments\\\";a:0:{}s:7:\\\"\\u0000*\\u0000tags\\\";a:0:{}s:11:\\\"\\u0000*\\u0000metadata\\\";a:0:{}s:9:\\\"callbacks\\\";a:0:{}s:5:\\\"theme\\\";N;s:6:\\\"mailer\\\";s:4:\\\"smtp\\\";s:29:\\\"\\u0000*\\u0000assertionableRenderStrings\\\";N;s:4:\\\"user\\\";O:15:\\\"App\\\\Models\\\\User\\\":36:{s:13:\\\"\\u0000*\\u0000connection\\\";s:5:\\\"mysql\\\";s:8:\\\"\\u0000*\\u0000table\\\";s:5:\\\"users\\\";s:13:\\\"\\u0000*\\u0000primaryKey\\\";s:2:\\\"id\\\";s:10:\\\"\\u0000*\\u0000keyType\\\";s:3:\\\"int\\\";s:12:\\\"incrementing\\\";b:1;s:7:\\\"\\u0000*\\u0000with\\\";a:0:{}s:12:\\\"\\u0000*\\u0000withCount\\\";a:0:{}s:19:\\\"preventsLazyLoading\\\";b:0;s:10:\\\"\\u0000*\\u0000perPage\\\";i:15;s:6:\\\"exists\\\";b:1;s:18:\\\"wasRecentlyCreated\\\";b:0;s:28:\\\"\\u0000*\\u0000escapeWhenCastingToString\\\";b:0;s:13:\\\"\\u0000*\\u0000attributes\\\";a:17:{s:2:\\\"id\\\";i:5;s:9:\\\"name_user\\\";s:7:\\\"Khalid_\\\";s:4:\\\"name\\\";s:6:\\\"khalid\\\";s:9:\\\"last_name\\\";s:9:\\\"benbaaddi\\\";s:5:\\\"email\\\";s:16:\\\"khalid@gmail.com\\\";s:8:\\\"typeUser\\\";s:10:\\\"freelancer\\\";s:8:\\\"verified\\\";s:3:\\\"YES\\\";s:14:\\\"specialization\\\";s:17:\\\"Digital Marketing\\\";s:8:\\\"jobTitle\\\";s:23:\\\"full stack devloppement\\\";s:3:\\\"bio\\\";s:324:\\\"I’m a passionate and experienced developer working as an independent freelancer. I specialize in building modern, scalable, and user-focused web applications, from concept to production. I help clients turn ideas into real, high-quality digital products with clean code, smart architecture, and strong attention to detail.\\\";s:6:\\\"skills\\\";s:88:\\\"[\\\"HTML\\\",\\\"CSS\\\",\\\"JavaScript\\\",\\\"RESTful APIs\\\",\\\"React.js\\\",\\\"PHP\\\",\\\"Node.js\\\",\\\"Vue.js\\\",\\\"Symfony\\\"]\\\";s:7:\\\"profile\\\";N;s:17:\\\"email_verified_at\\\";N;s:8:\\\"password\\\";s:60:\\\"$2y$12$mhW9QnqiiFJOUTaBgLixgOrF0rZXZ3OTdQcNS.zmrUpw9.aZNX7RO\\\";s:14:\\\"remember_token\\\";N;s:10:\\\"created_at\\\";s:19:\\\"2026-05-07 08:29:31\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-09 06:39:26\\\";}s:11:\\\"\\u0000*\\u0000original\\\";a:17:{s:2:\\\"id\\\";i:5;s:9:\\\"name_user\\\";s:7:\\\"Khalid_\\\";s:4:\\\"name\\\";s:6:\\\"khalid\\\";s:9:\\\"last_name\\\";s:9:\\\"benbaaddi\\\";s:5:\\\"email\\\";s:16:\\\"khalid@gmail.com\\\";s:8:\\\"typeUser\\\";s:10:\\\"freelancer\\\";s:8:\\\"verified\\\";s:3:\\\"YES\\\";s:14:\\\"specialization\\\";s:17:\\\"Digital Marketing\\\";s:8:\\\"jobTitle\\\";s:23:\\\"full stack devloppement\\\";s:3:\\\"bio\\\";s:324:\\\"I’m a passionate and experienced developer working as an independent freelancer. I specialize in building modern, scalable, and user-focused web applications, from concept to production. I help clients turn ideas into real, high-quality digital products with clean code, smart architecture, and strong attention to detail.\\\";s:6:\\\"skills\\\";s:88:\\\"[\\\"HTML\\\",\\\"CSS\\\",\\\"JavaScript\\\",\\\"RESTful APIs\\\",\\\"React.js\\\",\\\"PHP\\\",\\\"Node.js\\\",\\\"Vue.js\\\",\\\"Symfony\\\"]\\\";s:7:\\\"profile\\\";N;s:17:\\\"email_verified_at\\\";N;s:8:\\\"password\\\";s:60:\\\"$2y$12$mhW9QnqiiFJOUTaBgLixgOrF0rZXZ3OTdQcNS.zmrUpw9.aZNX7RO\\\";s:14:\\\"remember_token\\\";N;s:10:\\\"created_at\\\";s:19:\\\"2026-05-07 08:29:31\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-09 06:39:26\\\";}s:10:\\\"\\u0000*\\u0000changes\\\";a:2:{s:8:\\\"typeUser\\\";s:10:\\\"freelancer\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-09 06:39:26\\\";}s:11:\\\"\\u0000*\\u0000previous\\\";a:2:{s:8:\\\"typeUser\\\";s:6:\\\"client\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-09 06:38:47\\\";}s:8:\\\"\\u0000*\\u0000casts\\\";a:2:{s:17:\\\"email_verified_at\\\";s:8:\\\"datetime\\\";s:8:\\\"password\\\";s:6:\\\"hashed\\\";}s:17:\\\"\\u0000*\\u0000classCastCache\\\";a:0:{}s:21:\\\"\\u0000*\\u0000attributeCastCache\\\";a:0:{}s:13:\\\"\\u0000*\\u0000dateFormat\\\";N;s:10:\\\"\\u0000*\\u0000appends\\\";a:1:{i:0;s:14:\\\"average_rating\\\";}s:19:\\\"\\u0000*\\u0000dispatchesEvents\\\";a:0:{}s:14:\\\"\\u0000*\\u0000observables\\\";a:0:{}s:12:\\\"\\u0000*\\u0000relations\\\";a:0:{}s:10:\\\"\\u0000*\\u0000touches\\\";a:0:{}s:27:\\\"\\u0000*\\u0000relationAutoloadCallback\\\";N;s:26:\\\"\\u0000*\\u0000relationAutoloadContext\\\";N;s:10:\\\"timestamps\\\";b:1;s:13:\\\"usesUniqueIds\\\";b:0;s:9:\\\"\\u0000*\\u0000hidden\\\";a:2:{i:0;s:8:\\\"password\\\";i:1;s:14:\\\"remember_token\\\";}s:10:\\\"\\u0000*\\u0000visible\\\";a:0:{}s:11:\\\"\\u0000*\\u0000fillable\\\";a:7:{i:0;s:9:\\\"name_user\\\";i:1;s:4:\\\"name\\\";i:2;s:9:\\\"last_name\\\";i:3;s:5:\\\"email\\\";i:4;s:8:\\\"password\\\";i:5;s:8:\\\"typeUser\\\";i:6;s:8:\\\"verified\\\";}s:10:\\\"\\u0000*\\u0000guarded\\\";a:1:{i:0;s:1:\\\"*\\\";}s:19:\\\"\\u0000*\\u0000authPasswordName\\\";s:8:\\\"password\\\";s:20:\\\"\\u0000*\\u0000rememberTokenName\\\";s:14:\\\"remember_token\\\";s:14:\\\"\\u0000*\\u0000accessToken\\\";N;}}s:5:\\\"tries\\\";N;s:7:\\\"timeout\\\";N;s:13:\\\"maxExceptions\\\";N;s:17:\\\"shouldBeEncrypted\\\";b:0;s:10:\\\"connection\\\";N;s:5:\\\"queue\\\";N;s:12:\\\"messageGroup\\\";N;s:12:\\\"deduplicator\\\";N;s:5:\\\"delay\\\";O:25:\\\"Illuminate\\\\Support\\\\Carbon\\\":3:{s:4:\\\"date\\\";s:26:\\\"2026-05-09 06:41:26.035243\\\";s:13:\\\"timezone_type\\\";i:3;s:8:\\\"timezone\\\";s:3:\\\"UTC\\\";}s:11:\\\"afterCommit\\\";N;s:10:\\\"middleware\\\";a:0:{}s:7:\\\"chained\\\";a:0:{}s:15:\\\"chainConnection\\\";N;s:10:\\\"chainQueue\\\";N;s:19:\\\"chainCatchCallbacks\\\";N;s:3:\\\"job\\\";N;}\",\"batchId\":null},\"createdAt\":1778308766,\"delay\":120}',0,NULL,1778308886,1778308766),(5,'default','{\"uuid\":\"3325e28c-441a-49a3-a0f9-e77bb36fdb20\",\"displayName\":\"App\\\\Mail\\\\UserNotVerifiedMail\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":null,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":null,\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"Illuminate\\\\Mail\\\\SendQueuedMailable\",\"command\":\"O:34:\\\"Illuminate\\\\Mail\\\\SendQueuedMailable\\\":17:{s:8:\\\"mailable\\\";O:28:\\\"App\\\\Mail\\\\UserNotVerifiedMail\\\":22:{s:6:\\\"locale\\\";N;s:4:\\\"from\\\";a:0:{}s:2:\\\"to\\\";a:1:{i:0;a:2:{s:4:\\\"name\\\";N;s:7:\\\"address\\\";s:16:\\\"khalid@gmail.com\\\";}}s:2:\\\"cc\\\";a:0:{}s:3:\\\"bcc\\\";a:0:{}s:7:\\\"replyTo\\\";a:0:{}s:7:\\\"subject\\\";N;s:8:\\\"markdown\\\";N;s:7:\\\"\\u0000*\\u0000html\\\";N;s:4:\\\"view\\\";N;s:8:\\\"textView\\\";N;s:8:\\\"viewData\\\";a:0:{}s:11:\\\"attachments\\\";a:0:{}s:14:\\\"rawAttachments\\\";a:0:{}s:15:\\\"diskAttachments\\\";a:0:{}s:7:\\\"\\u0000*\\u0000tags\\\";a:0:{}s:11:\\\"\\u0000*\\u0000metadata\\\";a:0:{}s:9:\\\"callbacks\\\";a:0:{}s:5:\\\"theme\\\";N;s:6:\\\"mailer\\\";s:4:\\\"smtp\\\";s:29:\\\"\\u0000*\\u0000assertionableRenderStrings\\\";N;s:4:\\\"user\\\";O:15:\\\"App\\\\Models\\\\User\\\":36:{s:13:\\\"\\u0000*\\u0000connection\\\";s:5:\\\"mysql\\\";s:8:\\\"\\u0000*\\u0000table\\\";s:5:\\\"users\\\";s:13:\\\"\\u0000*\\u0000primaryKey\\\";s:2:\\\"id\\\";s:10:\\\"\\u0000*\\u0000keyType\\\";s:3:\\\"int\\\";s:12:\\\"incrementing\\\";b:1;s:7:\\\"\\u0000*\\u0000with\\\";a:0:{}s:12:\\\"\\u0000*\\u0000withCount\\\";a:0:{}s:19:\\\"preventsLazyLoading\\\";b:0;s:10:\\\"\\u0000*\\u0000perPage\\\";i:15;s:6:\\\"exists\\\";b:1;s:18:\\\"wasRecentlyCreated\\\";b:0;s:28:\\\"\\u0000*\\u0000escapeWhenCastingToString\\\";b:0;s:13:\\\"\\u0000*\\u0000attributes\\\";a:17:{s:2:\\\"id\\\";i:5;s:9:\\\"name_user\\\";s:7:\\\"Khalid_\\\";s:4:\\\"name\\\";s:6:\\\"khalid\\\";s:9:\\\"last_name\\\";s:9:\\\"benbaaddi\\\";s:5:\\\"email\\\";s:16:\\\"khalid@gmail.com\\\";s:8:\\\"typeUser\\\";s:6:\\\"client\\\";s:8:\\\"verified\\\";s:2:\\\"NO\\\";s:14:\\\"specialization\\\";s:17:\\\"Digital Marketing\\\";s:8:\\\"jobTitle\\\";s:23:\\\"full stack devloppement\\\";s:3:\\\"bio\\\";s:324:\\\"I’m a passionate and experienced developer working as an independent freelancer. I specialize in building modern, scalable, and user-focused web applications, from concept to production. I help clients turn ideas into real, high-quality digital products with clean code, smart architecture, and strong attention to detail.\\\";s:6:\\\"skills\\\";s:88:\\\"[\\\"HTML\\\",\\\"CSS\\\",\\\"JavaScript\\\",\\\"RESTful APIs\\\",\\\"React.js\\\",\\\"PHP\\\",\\\"Node.js\\\",\\\"Vue.js\\\",\\\"Symfony\\\"]\\\";s:7:\\\"profile\\\";N;s:17:\\\"email_verified_at\\\";N;s:8:\\\"password\\\";s:60:\\\"$2y$12$mhW9QnqiiFJOUTaBgLixgOrF0rZXZ3OTdQcNS.zmrUpw9.aZNX7RO\\\";s:14:\\\"remember_token\\\";N;s:10:\\\"created_at\\\";s:19:\\\"2026-05-07 08:29:31\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-09 06:42:46\\\";}s:11:\\\"\\u0000*\\u0000original\\\";a:17:{s:2:\\\"id\\\";i:5;s:9:\\\"name_user\\\";s:7:\\\"Khalid_\\\";s:4:\\\"name\\\";s:6:\\\"khalid\\\";s:9:\\\"last_name\\\";s:9:\\\"benbaaddi\\\";s:5:\\\"email\\\";s:16:\\\"khalid@gmail.com\\\";s:8:\\\"typeUser\\\";s:6:\\\"client\\\";s:8:\\\"verified\\\";s:2:\\\"NO\\\";s:14:\\\"specialization\\\";s:17:\\\"Digital Marketing\\\";s:8:\\\"jobTitle\\\";s:23:\\\"full stack devloppement\\\";s:3:\\\"bio\\\";s:324:\\\"I’m a passionate and experienced developer working as an independent freelancer. I specialize in building modern, scalable, and user-focused web applications, from concept to production. I help clients turn ideas into real, high-quality digital products with clean code, smart architecture, and strong attention to detail.\\\";s:6:\\\"skills\\\";s:88:\\\"[\\\"HTML\\\",\\\"CSS\\\",\\\"JavaScript\\\",\\\"RESTful APIs\\\",\\\"React.js\\\",\\\"PHP\\\",\\\"Node.js\\\",\\\"Vue.js\\\",\\\"Symfony\\\"]\\\";s:7:\\\"profile\\\";N;s:17:\\\"email_verified_at\\\";N;s:8:\\\"password\\\";s:60:\\\"$2y$12$mhW9QnqiiFJOUTaBgLixgOrF0rZXZ3OTdQcNS.zmrUpw9.aZNX7RO\\\";s:14:\\\"remember_token\\\";N;s:10:\\\"created_at\\\";s:19:\\\"2026-05-07 08:29:31\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-09 06:42:46\\\";}s:10:\\\"\\u0000*\\u0000changes\\\";a:2:{s:8:\\\"verified\\\";s:2:\\\"NO\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-09 06:42:46\\\";}s:11:\\\"\\u0000*\\u0000previous\\\";a:2:{s:8:\\\"verified\\\";s:3:\\\"YES\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-09 06:42:02\\\";}s:8:\\\"\\u0000*\\u0000casts\\\";a:2:{s:17:\\\"email_verified_at\\\";s:8:\\\"datetime\\\";s:8:\\\"password\\\";s:6:\\\"hashed\\\";}s:17:\\\"\\u0000*\\u0000classCastCache\\\";a:0:{}s:21:\\\"\\u0000*\\u0000attributeCastCache\\\";a:0:{}s:13:\\\"\\u0000*\\u0000dateFormat\\\";N;s:10:\\\"\\u0000*\\u0000appends\\\";a:1:{i:0;s:14:\\\"average_rating\\\";}s:19:\\\"\\u0000*\\u0000dispatchesEvents\\\";a:0:{}s:14:\\\"\\u0000*\\u0000observables\\\";a:0:{}s:12:\\\"\\u0000*\\u0000relations\\\";a:0:{}s:10:\\\"\\u0000*\\u0000touches\\\";a:0:{}s:27:\\\"\\u0000*\\u0000relationAutoloadCallback\\\";N;s:26:\\\"\\u0000*\\u0000relationAutoloadContext\\\";N;s:10:\\\"timestamps\\\";b:1;s:13:\\\"usesUniqueIds\\\";b:0;s:9:\\\"\\u0000*\\u0000hidden\\\";a:2:{i:0;s:8:\\\"password\\\";i:1;s:14:\\\"remember_token\\\";}s:10:\\\"\\u0000*\\u0000visible\\\";a:0:{}s:11:\\\"\\u0000*\\u0000fillable\\\";a:7:{i:0;s:9:\\\"name_user\\\";i:1;s:4:\\\"name\\\";i:2;s:9:\\\"last_name\\\";i:3;s:5:\\\"email\\\";i:4;s:8:\\\"password\\\";i:5;s:8:\\\"typeUser\\\";i:6;s:8:\\\"verified\\\";}s:10:\\\"\\u0000*\\u0000guarded\\\";a:1:{i:0;s:1:\\\"*\\\";}s:19:\\\"\\u0000*\\u0000authPasswordName\\\";s:8:\\\"password\\\";s:20:\\\"\\u0000*\\u0000rememberTokenName\\\";s:14:\\\"remember_token\\\";s:14:\\\"\\u0000*\\u0000accessToken\\\";N;}}s:5:\\\"tries\\\";N;s:7:\\\"timeout\\\";N;s:13:\\\"maxExceptions\\\";N;s:17:\\\"shouldBeEncrypted\\\";b:0;s:10:\\\"connection\\\";N;s:5:\\\"queue\\\";N;s:12:\\\"messageGroup\\\";N;s:12:\\\"deduplicator\\\";N;s:5:\\\"delay\\\";O:25:\\\"Illuminate\\\\Support\\\\Carbon\\\":3:{s:4:\\\"date\\\";s:26:\\\"2026-05-09 06:44:46.054600\\\";s:13:\\\"timezone_type\\\";i:3;s:8:\\\"timezone\\\";s:3:\\\"UTC\\\";}s:11:\\\"afterCommit\\\";N;s:10:\\\"middleware\\\";a:0:{}s:7:\\\"chained\\\";a:0:{}s:15:\\\"chainConnection\\\";N;s:10:\\\"chainQueue\\\";N;s:19:\\\"chainCatchCallbacks\\\";N;s:3:\\\"job\\\";N;}\",\"batchId\":null},\"createdAt\":1778308966,\"delay\":120}',0,NULL,1778309086,1778308966),(6,'default','{\"uuid\":\"678b22e3-fbba-438a-9d3c-54bf7200b89b\",\"displayName\":\"App\\\\Mail\\\\UserVerifiedMail\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":null,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":null,\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"Illuminate\\\\Mail\\\\SendQueuedMailable\",\"command\":\"O:34:\\\"Illuminate\\\\Mail\\\\SendQueuedMailable\\\":17:{s:8:\\\"mailable\\\";O:25:\\\"App\\\\Mail\\\\UserVerifiedMail\\\":22:{s:6:\\\"locale\\\";N;s:4:\\\"from\\\";a:0:{}s:2:\\\"to\\\";a:1:{i:0;a:2:{s:4:\\\"name\\\";N;s:7:\\\"address\\\";s:18:\\\"baosimo6@gmail.com\\\";}}s:2:\\\"cc\\\";a:0:{}s:3:\\\"bcc\\\";a:0:{}s:7:\\\"replyTo\\\";a:0:{}s:7:\\\"subject\\\";N;s:8:\\\"markdown\\\";N;s:7:\\\"\\u0000*\\u0000html\\\";N;s:4:\\\"view\\\";N;s:8:\\\"textView\\\";N;s:8:\\\"viewData\\\";a:0:{}s:11:\\\"attachments\\\";a:0:{}s:14:\\\"rawAttachments\\\";a:0:{}s:15:\\\"diskAttachments\\\";a:0:{}s:7:\\\"\\u0000*\\u0000tags\\\";a:0:{}s:11:\\\"\\u0000*\\u0000metadata\\\";a:0:{}s:9:\\\"callbacks\\\";a:0:{}s:5:\\\"theme\\\";N;s:6:\\\"mailer\\\";s:4:\\\"smtp\\\";s:29:\\\"\\u0000*\\u0000assertionableRenderStrings\\\";N;s:4:\\\"user\\\";O:15:\\\"App\\\\Models\\\\User\\\":36:{s:13:\\\"\\u0000*\\u0000connection\\\";s:5:\\\"mysql\\\";s:8:\\\"\\u0000*\\u0000table\\\";s:5:\\\"users\\\";s:13:\\\"\\u0000*\\u0000primaryKey\\\";s:2:\\\"id\\\";s:10:\\\"\\u0000*\\u0000keyType\\\";s:3:\\\"int\\\";s:12:\\\"incrementing\\\";b:1;s:7:\\\"\\u0000*\\u0000with\\\";a:0:{}s:12:\\\"\\u0000*\\u0000withCount\\\";a:0:{}s:19:\\\"preventsLazyLoading\\\";b:0;s:10:\\\"\\u0000*\\u0000perPage\\\";i:15;s:6:\\\"exists\\\";b:1;s:18:\\\"wasRecentlyCreated\\\";b:0;s:28:\\\"\\u0000*\\u0000escapeWhenCastingToString\\\";b:0;s:13:\\\"\\u0000*\\u0000attributes\\\";a:23:{s:2:\\\"id\\\";i:6;s:9:\\\"name_user\\\";s:5:\\\"abde_\\\";s:4:\\\"name\\\";s:7:\\\"mohamed\\\";s:9:\\\"last_name\\\";s:8:\\\"baoubbou\\\";s:5:\\\"email\\\";s:18:\\\"baosimo6@gmail.com\\\";s:8:\\\"typeUser\\\";s:10:\\\"freelancer\\\";s:8:\\\"verified\\\";s:3:\\\"YES\\\";s:14:\\\"specialization\\\";s:15:\\\"Web Development\\\";s:8:\\\"jobTitle\\\";s:6:\\\"kwdhsc\\\";s:3:\\\"bio\\\";s:16:\\\"ouaedhciynceakwj\\\";s:6:\\\"skills\\\";s:34:\\\"[\\\"CSS\\\",\\\"JavaScript\\\",\\\"UX Research\\\"]\\\";s:7:\\\"profile\\\";s:68:\\\"http:\\/\\/127.0.0.1:8000\\/storage\\/profiles\\/1778310815_69fede9f17d7f.jpeg\\\";s:17:\\\"email_verified_at\\\";N;s:8:\\\"password\\\";s:60:\\\"$2y$12$3chstBVWcQAI0M\\/tZnnFa.lrE78IF9N.1CBmTg85prcRdRviVcW7a\\\";s:14:\\\"remember_token\\\";N;s:10:\\\"created_at\\\";s:19:\\\"2026-05-07 11:57:55\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-09 11:50:05\\\";s:7:\\\"country\\\";s:7:\\\"morocco\\\";s:6:\\\"gender\\\";s:4:\\\"Male\\\";s:8:\\\"birthday\\\";s:10:\\\"2026-05-15\\\";s:12:\\\"phone_number\\\";s:10:\\\"0719525756\\\";s:20:\\\"hide_profile_picture\\\";i:0;s:12:\\\"hide_profile\\\";i:0;}s:11:\\\"\\u0000*\\u0000original\\\";a:23:{s:2:\\\"id\\\";i:6;s:9:\\\"name_user\\\";s:5:\\\"abde_\\\";s:4:\\\"name\\\";s:7:\\\"mohamed\\\";s:9:\\\"last_name\\\";s:8:\\\"baoubbou\\\";s:5:\\\"email\\\";s:18:\\\"baosimo6@gmail.com\\\";s:8:\\\"typeUser\\\";s:10:\\\"freelancer\\\";s:8:\\\"verified\\\";s:3:\\\"YES\\\";s:14:\\\"specialization\\\";s:15:\\\"Web Development\\\";s:8:\\\"jobTitle\\\";s:6:\\\"kwdhsc\\\";s:3:\\\"bio\\\";s:16:\\\"ouaedhciynceakwj\\\";s:6:\\\"skills\\\";s:34:\\\"[\\\"CSS\\\",\\\"JavaScript\\\",\\\"UX Research\\\"]\\\";s:7:\\\"profile\\\";s:68:\\\"http:\\/\\/127.0.0.1:8000\\/storage\\/profiles\\/1778310815_69fede9f17d7f.jpeg\\\";s:17:\\\"email_verified_at\\\";N;s:8:\\\"password\\\";s:60:\\\"$2y$12$3chstBVWcQAI0M\\/tZnnFa.lrE78IF9N.1CBmTg85prcRdRviVcW7a\\\";s:14:\\\"remember_token\\\";N;s:10:\\\"created_at\\\";s:19:\\\"2026-05-07 11:57:55\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-09 11:50:05\\\";s:7:\\\"country\\\";s:7:\\\"morocco\\\";s:6:\\\"gender\\\";s:4:\\\"Male\\\";s:8:\\\"birthday\\\";s:10:\\\"2026-05-15\\\";s:12:\\\"phone_number\\\";s:10:\\\"0719525756\\\";s:20:\\\"hide_profile_picture\\\";i:0;s:12:\\\"hide_profile\\\";i:0;}s:10:\\\"\\u0000*\\u0000changes\\\";a:2:{s:8:\\\"verified\\\";s:3:\\\"YES\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-09 11:50:05\\\";}s:11:\\\"\\u0000*\\u0000previous\\\";a:2:{s:8:\\\"verified\\\";s:7:\\\"PENDING\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-09 07:13:35\\\";}s:8:\\\"\\u0000*\\u0000casts\\\";a:2:{s:17:\\\"email_verified_at\\\";s:8:\\\"datetime\\\";s:8:\\\"password\\\";s:6:\\\"hashed\\\";}s:17:\\\"\\u0000*\\u0000classCastCache\\\";a:0:{}s:21:\\\"\\u0000*\\u0000attributeCastCache\\\";a:0:{}s:13:\\\"\\u0000*\\u0000dateFormat\\\";N;s:10:\\\"\\u0000*\\u0000appends\\\";a:1:{i:0;s:14:\\\"average_rating\\\";}s:19:\\\"\\u0000*\\u0000dispatchesEvents\\\";a:0:{}s:14:\\\"\\u0000*\\u0000observables\\\";a:0:{}s:12:\\\"\\u0000*\\u0000relations\\\";a:0:{}s:10:\\\"\\u0000*\\u0000touches\\\";a:0:{}s:27:\\\"\\u0000*\\u0000relationAutoloadCallback\\\";N;s:26:\\\"\\u0000*\\u0000relationAutoloadContext\\\";N;s:10:\\\"timestamps\\\";b:1;s:13:\\\"usesUniqueIds\\\";b:0;s:9:\\\"\\u0000*\\u0000hidden\\\";a:2:{i:0;s:8:\\\"password\\\";i:1;s:14:\\\"remember_token\\\";}s:10:\\\"\\u0000*\\u0000visible\\\";a:0:{}s:11:\\\"\\u0000*\\u0000fillable\\\";a:13:{i:0;s:9:\\\"name_user\\\";i:1;s:4:\\\"name\\\";i:2;s:9:\\\"last_name\\\";i:3;s:5:\\\"email\\\";i:4;s:8:\\\"password\\\";i:5;s:8:\\\"typeUser\\\";i:6;s:8:\\\"verified\\\";i:7;s:7:\\\"country\\\";i:8;s:6:\\\"gender\\\";i:9;s:8:\\\"birthday\\\";i:10;s:12:\\\"phone_number\\\";i:11;s:20:\\\"hide_profile_picture\\\";i:12;s:12:\\\"hide_profile\\\";}s:10:\\\"\\u0000*\\u0000guarded\\\";a:1:{i:0;s:1:\\\"*\\\";}s:19:\\\"\\u0000*\\u0000authPasswordName\\\";s:8:\\\"password\\\";s:20:\\\"\\u0000*\\u0000rememberTokenName\\\";s:14:\\\"remember_token\\\";s:14:\\\"\\u0000*\\u0000accessToken\\\";N;}}s:5:\\\"tries\\\";N;s:7:\\\"timeout\\\";N;s:13:\\\"maxExceptions\\\";N;s:17:\\\"shouldBeEncrypted\\\";b:0;s:10:\\\"connection\\\";N;s:5:\\\"queue\\\";N;s:12:\\\"messageGroup\\\";N;s:12:\\\"deduplicator\\\";N;s:5:\\\"delay\\\";O:25:\\\"Illuminate\\\\Support\\\\Carbon\\\":3:{s:4:\\\"date\\\";s:26:\\\"2026-05-09 11:52:05.623500\\\";s:13:\\\"timezone_type\\\";i:3;s:8:\\\"timezone\\\";s:3:\\\"UTC\\\";}s:11:\\\"afterCommit\\\";N;s:10:\\\"middleware\\\";a:0:{}s:7:\\\"chained\\\";a:0:{}s:15:\\\"chainConnection\\\";N;s:10:\\\"chainQueue\\\";N;s:19:\\\"chainCatchCallbacks\\\";N;s:3:\\\"job\\\";N;}\",\"batchId\":null},\"createdAt\":1778327405,\"delay\":120}',0,NULL,1778327525,1778327405),(7,'default','{\"uuid\":\"7c28c727-7f65-4563-9108-77006bcf9a10\",\"displayName\":\"App\\\\Mail\\\\UserVerifiedMail\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":null,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":null,\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"Illuminate\\\\Mail\\\\SendQueuedMailable\",\"command\":\"O:34:\\\"Illuminate\\\\Mail\\\\SendQueuedMailable\\\":17:{s:8:\\\"mailable\\\";O:25:\\\"App\\\\Mail\\\\UserVerifiedMail\\\":22:{s:6:\\\"locale\\\";N;s:4:\\\"from\\\";a:0:{}s:2:\\\"to\\\";a:1:{i:0;a:2:{s:4:\\\"name\\\";N;s:7:\\\"address\\\";s:19:\\\"fweliudhk@Gmail.com\\\";}}s:2:\\\"cc\\\";a:0:{}s:3:\\\"bcc\\\";a:0:{}s:7:\\\"replyTo\\\";a:0:{}s:7:\\\"subject\\\";N;s:8:\\\"markdown\\\";N;s:7:\\\"\\u0000*\\u0000html\\\";N;s:4:\\\"view\\\";N;s:8:\\\"textView\\\";N;s:8:\\\"viewData\\\";a:0:{}s:11:\\\"attachments\\\";a:0:{}s:14:\\\"rawAttachments\\\";a:0:{}s:15:\\\"diskAttachments\\\";a:0:{}s:7:\\\"\\u0000*\\u0000tags\\\";a:0:{}s:11:\\\"\\u0000*\\u0000metadata\\\";a:0:{}s:9:\\\"callbacks\\\";a:0:{}s:5:\\\"theme\\\";N;s:6:\\\"mailer\\\";s:4:\\\"smtp\\\";s:29:\\\"\\u0000*\\u0000assertionableRenderStrings\\\";N;s:4:\\\"user\\\";O:15:\\\"App\\\\Models\\\\User\\\":36:{s:13:\\\"\\u0000*\\u0000connection\\\";s:5:\\\"mysql\\\";s:8:\\\"\\u0000*\\u0000table\\\";s:5:\\\"users\\\";s:13:\\\"\\u0000*\\u0000primaryKey\\\";s:2:\\\"id\\\";s:10:\\\"\\u0000*\\u0000keyType\\\";s:3:\\\"int\\\";s:12:\\\"incrementing\\\";b:1;s:7:\\\"\\u0000*\\u0000with\\\";a:0:{}s:12:\\\"\\u0000*\\u0000withCount\\\";a:0:{}s:19:\\\"preventsLazyLoading\\\";b:0;s:10:\\\"\\u0000*\\u0000perPage\\\";i:15;s:6:\\\"exists\\\";b:1;s:18:\\\"wasRecentlyCreated\\\";b:0;s:28:\\\"\\u0000*\\u0000escapeWhenCastingToString\\\";b:0;s:13:\\\"\\u0000*\\u0000attributes\\\";a:23:{s:2:\\\"id\\\";i:7;s:9:\\\"name_user\\\";s:6:\\\"lsdns_\\\";s:4:\\\"name\\\";s:10:\\\"MA-SPOTIFY\\\";s:9:\\\"last_name\\\";s:5:\\\"dscxz\\\";s:5:\\\"email\\\";s:19:\\\"fweliudhk@Gmail.com\\\";s:8:\\\"typeUser\\\";s:10:\\\"freelancer\\\";s:8:\\\"verified\\\";s:3:\\\"YES\\\";s:14:\\\"specialization\\\";N;s:8:\\\"jobTitle\\\";N;s:3:\\\"bio\\\";N;s:6:\\\"skills\\\";N;s:7:\\\"profile\\\";N;s:17:\\\"email_verified_at\\\";N;s:8:\\\"password\\\";s:60:\\\"$2y$12$D3K31RsUrpswrD1HRt5a9uX0zoK9UULGIbgGAC3oI6m3c54qKsmg6\\\";s:14:\\\"remember_token\\\";N;s:10:\\\"created_at\\\";s:19:\\\"2026-05-09 12:09:54\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-09 12:16:20\\\";s:7:\\\"country\\\";N;s:6:\\\"gender\\\";N;s:8:\\\"birthday\\\";N;s:12:\\\"phone_number\\\";N;s:20:\\\"hide_profile_picture\\\";i:0;s:12:\\\"hide_profile\\\";i:0;}s:11:\\\"\\u0000*\\u0000original\\\";a:23:{s:2:\\\"id\\\";i:7;s:9:\\\"name_user\\\";s:6:\\\"lsdns_\\\";s:4:\\\"name\\\";s:10:\\\"MA-SPOTIFY\\\";s:9:\\\"last_name\\\";s:5:\\\"dscxz\\\";s:5:\\\"email\\\";s:19:\\\"fweliudhk@Gmail.com\\\";s:8:\\\"typeUser\\\";s:10:\\\"freelancer\\\";s:8:\\\"verified\\\";s:3:\\\"YES\\\";s:14:\\\"specialization\\\";N;s:8:\\\"jobTitle\\\";N;s:3:\\\"bio\\\";N;s:6:\\\"skills\\\";N;s:7:\\\"profile\\\";N;s:17:\\\"email_verified_at\\\";N;s:8:\\\"password\\\";s:60:\\\"$2y$12$D3K31RsUrpswrD1HRt5a9uX0zoK9UULGIbgGAC3oI6m3c54qKsmg6\\\";s:14:\\\"remember_token\\\";N;s:10:\\\"created_at\\\";s:19:\\\"2026-05-09 12:09:54\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-09 12:16:20\\\";s:7:\\\"country\\\";N;s:6:\\\"gender\\\";N;s:8:\\\"birthday\\\";N;s:12:\\\"phone_number\\\";N;s:20:\\\"hide_profile_picture\\\";i:0;s:12:\\\"hide_profile\\\";i:0;}s:10:\\\"\\u0000*\\u0000changes\\\";a:2:{s:8:\\\"verified\\\";s:3:\\\"YES\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-09 12:16:20\\\";}s:11:\\\"\\u0000*\\u0000previous\\\";a:2:{s:8:\\\"verified\\\";s:7:\\\"PENDING\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-09 12:10:01\\\";}s:8:\\\"\\u0000*\\u0000casts\\\";a:2:{s:17:\\\"email_verified_at\\\";s:8:\\\"datetime\\\";s:8:\\\"password\\\";s:6:\\\"hashed\\\";}s:17:\\\"\\u0000*\\u0000classCastCache\\\";a:0:{}s:21:\\\"\\u0000*\\u0000attributeCastCache\\\";a:0:{}s:13:\\\"\\u0000*\\u0000dateFormat\\\";N;s:10:\\\"\\u0000*\\u0000appends\\\";a:1:{i:0;s:14:\\\"average_rating\\\";}s:19:\\\"\\u0000*\\u0000dispatchesEvents\\\";a:0:{}s:14:\\\"\\u0000*\\u0000observables\\\";a:0:{}s:12:\\\"\\u0000*\\u0000relations\\\";a:0:{}s:10:\\\"\\u0000*\\u0000touches\\\";a:0:{}s:27:\\\"\\u0000*\\u0000relationAutoloadCallback\\\";N;s:26:\\\"\\u0000*\\u0000relationAutoloadContext\\\";N;s:10:\\\"timestamps\\\";b:1;s:13:\\\"usesUniqueIds\\\";b:0;s:9:\\\"\\u0000*\\u0000hidden\\\";a:2:{i:0;s:8:\\\"password\\\";i:1;s:14:\\\"remember_token\\\";}s:10:\\\"\\u0000*\\u0000visible\\\";a:0:{}s:11:\\\"\\u0000*\\u0000fillable\\\";a:13:{i:0;s:9:\\\"name_user\\\";i:1;s:4:\\\"name\\\";i:2;s:9:\\\"last_name\\\";i:3;s:5:\\\"email\\\";i:4;s:8:\\\"password\\\";i:5;s:8:\\\"typeUser\\\";i:6;s:8:\\\"verified\\\";i:7;s:7:\\\"country\\\";i:8;s:6:\\\"gender\\\";i:9;s:8:\\\"birthday\\\";i:10;s:12:\\\"phone_number\\\";i:11;s:20:\\\"hide_profile_picture\\\";i:12;s:12:\\\"hide_profile\\\";}s:10:\\\"\\u0000*\\u0000guarded\\\";a:1:{i:0;s:1:\\\"*\\\";}s:19:\\\"\\u0000*\\u0000authPasswordName\\\";s:8:\\\"password\\\";s:20:\\\"\\u0000*\\u0000rememberTokenName\\\";s:14:\\\"remember_token\\\";s:14:\\\"\\u0000*\\u0000accessToken\\\";N;}}s:5:\\\"tries\\\";N;s:7:\\\"timeout\\\";N;s:13:\\\"maxExceptions\\\";N;s:17:\\\"shouldBeEncrypted\\\";b:0;s:10:\\\"connection\\\";N;s:5:\\\"queue\\\";N;s:12:\\\"messageGroup\\\";N;s:12:\\\"deduplicator\\\";N;s:5:\\\"delay\\\";O:25:\\\"Illuminate\\\\Support\\\\Carbon\\\":3:{s:4:\\\"date\\\";s:26:\\\"2026-05-09 12:18:20.314255\\\";s:13:\\\"timezone_type\\\";i:3;s:8:\\\"timezone\\\";s:3:\\\"UTC\\\";}s:11:\\\"afterCommit\\\";N;s:10:\\\"middleware\\\";a:0:{}s:7:\\\"chained\\\";a:0:{}s:15:\\\"chainConnection\\\";N;s:10:\\\"chainQueue\\\";N;s:19:\\\"chainCatchCallbacks\\\";N;s:3:\\\"job\\\";N;}\",\"batchId\":null},\"createdAt\":1778328980,\"delay\":120}',0,NULL,1778329100,1778328980),(8,'default','{\"uuid\":\"08530417-e46a-493d-b694-32e41d3b403c\",\"displayName\":\"App\\\\Mail\\\\UserNotVerifiedMail\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":null,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":null,\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"Illuminate\\\\Mail\\\\SendQueuedMailable\",\"command\":\"O:34:\\\"Illuminate\\\\Mail\\\\SendQueuedMailable\\\":17:{s:8:\\\"mailable\\\";O:28:\\\"App\\\\Mail\\\\UserNotVerifiedMail\\\":22:{s:6:\\\"locale\\\";N;s:4:\\\"from\\\";a:0:{}s:2:\\\"to\\\";a:1:{i:0;a:2:{s:4:\\\"name\\\";N;s:7:\\\"address\\\";s:19:\\\"fweliudhk@Gmail.com\\\";}}s:2:\\\"cc\\\";a:0:{}s:3:\\\"bcc\\\";a:0:{}s:7:\\\"replyTo\\\";a:0:{}s:7:\\\"subject\\\";N;s:8:\\\"markdown\\\";N;s:7:\\\"\\u0000*\\u0000html\\\";N;s:4:\\\"view\\\";N;s:8:\\\"textView\\\";N;s:8:\\\"viewData\\\";a:0:{}s:11:\\\"attachments\\\";a:0:{}s:14:\\\"rawAttachments\\\";a:0:{}s:15:\\\"diskAttachments\\\";a:0:{}s:7:\\\"\\u0000*\\u0000tags\\\";a:0:{}s:11:\\\"\\u0000*\\u0000metadata\\\";a:0:{}s:9:\\\"callbacks\\\";a:0:{}s:5:\\\"theme\\\";N;s:6:\\\"mailer\\\";s:4:\\\"smtp\\\";s:29:\\\"\\u0000*\\u0000assertionableRenderStrings\\\";N;s:4:\\\"user\\\";O:15:\\\"App\\\\Models\\\\User\\\":36:{s:13:\\\"\\u0000*\\u0000connection\\\";s:5:\\\"mysql\\\";s:8:\\\"\\u0000*\\u0000table\\\";s:5:\\\"users\\\";s:13:\\\"\\u0000*\\u0000primaryKey\\\";s:2:\\\"id\\\";s:10:\\\"\\u0000*\\u0000keyType\\\";s:3:\\\"int\\\";s:12:\\\"incrementing\\\";b:1;s:7:\\\"\\u0000*\\u0000with\\\";a:0:{}s:12:\\\"\\u0000*\\u0000withCount\\\";a:0:{}s:19:\\\"preventsLazyLoading\\\";b:0;s:10:\\\"\\u0000*\\u0000perPage\\\";i:15;s:6:\\\"exists\\\";b:1;s:18:\\\"wasRecentlyCreated\\\";b:0;s:28:\\\"\\u0000*\\u0000escapeWhenCastingToString\\\";b:0;s:13:\\\"\\u0000*\\u0000attributes\\\";a:23:{s:2:\\\"id\\\";i:7;s:9:\\\"name_user\\\";s:6:\\\"lsdns_\\\";s:4:\\\"name\\\";s:10:\\\"MA-SPOTIFY\\\";s:9:\\\"last_name\\\";s:5:\\\"dscxz\\\";s:5:\\\"email\\\";s:19:\\\"fweliudhk@Gmail.com\\\";s:8:\\\"typeUser\\\";s:10:\\\"freelancer\\\";s:8:\\\"verified\\\";s:2:\\\"NO\\\";s:14:\\\"specialization\\\";N;s:8:\\\"jobTitle\\\";N;s:3:\\\"bio\\\";N;s:6:\\\"skills\\\";N;s:7:\\\"profile\\\";N;s:17:\\\"email_verified_at\\\";N;s:8:\\\"password\\\";s:60:\\\"$2y$12$D3K31RsUrpswrD1HRt5a9uX0zoK9UULGIbgGAC3oI6m3c54qKsmg6\\\";s:14:\\\"remember_token\\\";N;s:10:\\\"created_at\\\";s:19:\\\"2026-05-09 12:09:54\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-09 12:17:46\\\";s:7:\\\"country\\\";N;s:6:\\\"gender\\\";N;s:8:\\\"birthday\\\";N;s:12:\\\"phone_number\\\";N;s:20:\\\"hide_profile_picture\\\";i:0;s:12:\\\"hide_profile\\\";i:0;}s:11:\\\"\\u0000*\\u0000original\\\";a:23:{s:2:\\\"id\\\";i:7;s:9:\\\"name_user\\\";s:6:\\\"lsdns_\\\";s:4:\\\"name\\\";s:10:\\\"MA-SPOTIFY\\\";s:9:\\\"last_name\\\";s:5:\\\"dscxz\\\";s:5:\\\"email\\\";s:19:\\\"fweliudhk@Gmail.com\\\";s:8:\\\"typeUser\\\";s:10:\\\"freelancer\\\";s:8:\\\"verified\\\";s:2:\\\"NO\\\";s:14:\\\"specialization\\\";N;s:8:\\\"jobTitle\\\";N;s:3:\\\"bio\\\";N;s:6:\\\"skills\\\";N;s:7:\\\"profile\\\";N;s:17:\\\"email_verified_at\\\";N;s:8:\\\"password\\\";s:60:\\\"$2y$12$D3K31RsUrpswrD1HRt5a9uX0zoK9UULGIbgGAC3oI6m3c54qKsmg6\\\";s:14:\\\"remember_token\\\";N;s:10:\\\"created_at\\\";s:19:\\\"2026-05-09 12:09:54\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-09 12:17:46\\\";s:7:\\\"country\\\";N;s:6:\\\"gender\\\";N;s:8:\\\"birthday\\\";N;s:12:\\\"phone_number\\\";N;s:20:\\\"hide_profile_picture\\\";i:0;s:12:\\\"hide_profile\\\";i:0;}s:10:\\\"\\u0000*\\u0000changes\\\";a:2:{s:8:\\\"verified\\\";s:2:\\\"NO\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-09 12:17:46\\\";}s:11:\\\"\\u0000*\\u0000previous\\\";a:2:{s:8:\\\"verified\\\";s:3:\\\"YES\\\";s:10:\\\"updated_at\\\";s:19:\\\"2026-05-09 12:16:20\\\";}s:8:\\\"\\u0000*\\u0000casts\\\";a:2:{s:17:\\\"email_verified_at\\\";s:8:\\\"datetime\\\";s:8:\\\"password\\\";s:6:\\\"hashed\\\";}s:17:\\\"\\u0000*\\u0000classCastCache\\\";a:0:{}s:21:\\\"\\u0000*\\u0000attributeCastCache\\\";a:0:{}s:13:\\\"\\u0000*\\u0000dateFormat\\\";N;s:10:\\\"\\u0000*\\u0000appends\\\";a:1:{i:0;s:14:\\\"average_rating\\\";}s:19:\\\"\\u0000*\\u0000dispatchesEvents\\\";a:0:{}s:14:\\\"\\u0000*\\u0000observables\\\";a:0:{}s:12:\\\"\\u0000*\\u0000relations\\\";a:0:{}s:10:\\\"\\u0000*\\u0000touches\\\";a:0:{}s:27:\\\"\\u0000*\\u0000relationAutoloadCallback\\\";N;s:26:\\\"\\u0000*\\u0000relationAutoloadContext\\\";N;s:10:\\\"timestamps\\\";b:1;s:13:\\\"usesUniqueIds\\\";b:0;s:9:\\\"\\u0000*\\u0000hidden\\\";a:2:{i:0;s:8:\\\"password\\\";i:1;s:14:\\\"remember_token\\\";}s:10:\\\"\\u0000*\\u0000visible\\\";a:0:{}s:11:\\\"\\u0000*\\u0000fillable\\\";a:13:{i:0;s:9:\\\"name_user\\\";i:1;s:4:\\\"name\\\";i:2;s:9:\\\"last_name\\\";i:3;s:5:\\\"email\\\";i:4;s:8:\\\"password\\\";i:5;s:8:\\\"typeUser\\\";i:6;s:8:\\\"verified\\\";i:7;s:7:\\\"country\\\";i:8;s:6:\\\"gender\\\";i:9;s:8:\\\"birthday\\\";i:10;s:12:\\\"phone_number\\\";i:11;s:20:\\\"hide_profile_picture\\\";i:12;s:12:\\\"hide_profile\\\";}s:10:\\\"\\u0000*\\u0000guarded\\\";a:1:{i:0;s:1:\\\"*\\\";}s:19:\\\"\\u0000*\\u0000authPasswordName\\\";s:8:\\\"password\\\";s:20:\\\"\\u0000*\\u0000rememberTokenName\\\";s:14:\\\"remember_token\\\";s:14:\\\"\\u0000*\\u0000accessToken\\\";N;}}s:5:\\\"tries\\\";N;s:7:\\\"timeout\\\";N;s:13:\\\"maxExceptions\\\";N;s:17:\\\"shouldBeEncrypted\\\";b:0;s:10:\\\"connection\\\";N;s:5:\\\"queue\\\";N;s:12:\\\"messageGroup\\\";N;s:12:\\\"deduplicator\\\";N;s:5:\\\"delay\\\";O:25:\\\"Illuminate\\\\Support\\\\Carbon\\\":3:{s:4:\\\"date\\\";s:26:\\\"2026-05-09 12:19:47.001057\\\";s:13:\\\"timezone_type\\\";i:3;s:8:\\\"timezone\\\";s:3:\\\"UTC\\\";}s:11:\\\"afterCommit\\\";N;s:10:\\\"middleware\\\";a:0:{}s:7:\\\"chained\\\";a:0:{}s:15:\\\"chainConnection\\\";N;s:10:\\\"chainQueue\\\";N;s:19:\\\"chainCatchCallbacks\\\";N;s:3:\\\"job\\\";N;}\",\"batchId\":null},\"createdAt\":1778329067,\"delay\":120}',0,NULL,1778329187,1778329067),(9,'default','{\"uuid\":\"8e57e053-4403-42fc-ad3e-ad7cb9314ce8\",\"displayName\":\"App\\\\Events\\\\MessageSent\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":null,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":null,\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"Illuminate\\\\Broadcasting\\\\BroadcastEvent\",\"command\":\"O:38:\\\"Illuminate\\\\Broadcasting\\\\BroadcastEvent\\\":17:{s:5:\\\"event\\\";O:22:\\\"App\\\\Events\\\\MessageSent\\\":1:{s:7:\\\"message\\\";O:45:\\\"Illuminate\\\\Contracts\\\\Database\\\\ModelIdentifier\\\":5:{s:5:\\\"class\\\";s:18:\\\"App\\\\Models\\\\Message\\\";s:2:\\\"id\\\";i:6;s:9:\\\"relations\\\";a:1:{i:0;s:6:\\\"sender\\\";}s:10:\\\"connection\\\";s:5:\\\"mysql\\\";s:15:\\\"collectionClass\\\";N;}}s:5:\\\"tries\\\";N;s:7:\\\"timeout\\\";N;s:7:\\\"backoff\\\";N;s:13:\\\"maxExceptions\\\";N;s:23:\\\"deleteWhenMissingModels\\\";b:1;s:10:\\\"connection\\\";N;s:5:\\\"queue\\\";N;s:12:\\\"messageGroup\\\";N;s:12:\\\"deduplicator\\\";N;s:5:\\\"delay\\\";N;s:11:\\\"afterCommit\\\";N;s:10:\\\"middleware\\\";a:0:{}s:7:\\\"chained\\\";a:0:{}s:15:\\\"chainConnection\\\";N;s:10:\\\"chainQueue\\\";N;s:19:\\\"chainCatchCallbacks\\\";N;}\",\"batchId\":null},\"createdAt\":1778584013,\"delay\":null}',0,NULL,1778584013,1778584013),(10,'default','{\"uuid\":\"3ae46ec7-2440-4b4e-a594-6449f0931927\",\"displayName\":\"App\\\\Events\\\\NotificationSent\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":null,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":null,\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"Illuminate\\\\Broadcasting\\\\BroadcastEvent\",\"command\":\"O:38:\\\"Illuminate\\\\Broadcasting\\\\BroadcastEvent\\\":17:{s:5:\\\"event\\\";O:27:\\\"App\\\\Events\\\\NotificationSent\\\":1:{s:12:\\\"notification\\\";O:45:\\\"Illuminate\\\\Contracts\\\\Database\\\\ModelIdentifier\\\":5:{s:5:\\\"class\\\";s:23:\\\"App\\\\Models\\\\Notification\\\";s:2:\\\"id\\\";i:10;s:9:\\\"relations\\\";a:0:{}s:10:\\\"connection\\\";s:5:\\\"mysql\\\";s:15:\\\"collectionClass\\\";N;}}s:5:\\\"tries\\\";N;s:7:\\\"timeout\\\";N;s:7:\\\"backoff\\\";N;s:13:\\\"maxExceptions\\\";N;s:23:\\\"deleteWhenMissingModels\\\";b:1;s:10:\\\"connection\\\";N;s:5:\\\"queue\\\";N;s:12:\\\"messageGroup\\\";N;s:12:\\\"deduplicator\\\";N;s:5:\\\"delay\\\";N;s:11:\\\"afterCommit\\\";N;s:10:\\\"middleware\\\";a:0:{}s:7:\\\"chained\\\";a:0:{}s:15:\\\"chainConnection\\\";N;s:10:\\\"chainQueue\\\";N;s:19:\\\"chainCatchCallbacks\\\";N;}\",\"batchId\":null},\"createdAt\":1778584013,\"delay\":null}',0,NULL,1778584013,1778584013),(11,'default','{\"uuid\":\"a8113314-d30f-401f-b573-61204d763d35\",\"displayName\":\"App\\\\Events\\\\MessageSent\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":null,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":null,\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"Illuminate\\\\Broadcasting\\\\BroadcastEvent\",\"command\":\"O:38:\\\"Illuminate\\\\Broadcasting\\\\BroadcastEvent\\\":17:{s:5:\\\"event\\\";O:22:\\\"App\\\\Events\\\\MessageSent\\\":1:{s:7:\\\"message\\\";O:45:\\\"Illuminate\\\\Contracts\\\\Database\\\\ModelIdentifier\\\":5:{s:5:\\\"class\\\";s:18:\\\"App\\\\Models\\\\Message\\\";s:2:\\\"id\\\";i:7;s:9:\\\"relations\\\";a:1:{i:0;s:6:\\\"sender\\\";}s:10:\\\"connection\\\";s:5:\\\"mysql\\\";s:15:\\\"collectionClass\\\";N;}}s:5:\\\"tries\\\";N;s:7:\\\"timeout\\\";N;s:7:\\\"backoff\\\";N;s:13:\\\"maxExceptions\\\";N;s:23:\\\"deleteWhenMissingModels\\\";b:1;s:10:\\\"connection\\\";N;s:5:\\\"queue\\\";N;s:12:\\\"messageGroup\\\";N;s:12:\\\"deduplicator\\\";N;s:5:\\\"delay\\\";N;s:11:\\\"afterCommit\\\";N;s:10:\\\"middleware\\\";a:0:{}s:7:\\\"chained\\\";a:0:{}s:15:\\\"chainConnection\\\";N;s:10:\\\"chainQueue\\\";N;s:19:\\\"chainCatchCallbacks\\\";N;}\",\"batchId\":null},\"createdAt\":1778584076,\"delay\":null}',0,NULL,1778584076,1778584076),(12,'default','{\"uuid\":\"2bde6aaf-7591-4726-ab55-f2bc0ed50d6d\",\"displayName\":\"App\\\\Events\\\\NotificationSent\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":null,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":null,\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"Illuminate\\\\Broadcasting\\\\BroadcastEvent\",\"command\":\"O:38:\\\"Illuminate\\\\Broadcasting\\\\BroadcastEvent\\\":17:{s:5:\\\"event\\\";O:27:\\\"App\\\\Events\\\\NotificationSent\\\":1:{s:12:\\\"notification\\\";O:45:\\\"Illuminate\\\\Contracts\\\\Database\\\\ModelIdentifier\\\":5:{s:5:\\\"class\\\";s:23:\\\"App\\\\Models\\\\Notification\\\";s:2:\\\"id\\\";i:11;s:9:\\\"relations\\\";a:0:{}s:10:\\\"connection\\\";s:5:\\\"mysql\\\";s:15:\\\"collectionClass\\\";N;}}s:5:\\\"tries\\\";N;s:7:\\\"timeout\\\";N;s:7:\\\"backoff\\\";N;s:13:\\\"maxExceptions\\\";N;s:23:\\\"deleteWhenMissingModels\\\";b:1;s:10:\\\"connection\\\";N;s:5:\\\"queue\\\";N;s:12:\\\"messageGroup\\\";N;s:12:\\\"deduplicator\\\";N;s:5:\\\"delay\\\";N;s:11:\\\"afterCommit\\\";N;s:10:\\\"middleware\\\";a:0:{}s:7:\\\"chained\\\";a:0:{}s:15:\\\"chainConnection\\\";N;s:10:\\\"chainQueue\\\";N;s:19:\\\"chainCatchCallbacks\\\";N;}\",\"batchId\":null},\"createdAt\":1778584076,\"delay\":null}',0,NULL,1778584076,1778584076);
/*!40000 ALTER TABLE `jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `messages`
--

DROP TABLE IF EXISTS `messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `messages` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `conversation_id` bigint unsigned NOT NULL,
  `sender_id` bigint unsigned NOT NULL,
  `message` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'text',
  `metadata` json DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `messages_conversation_id_foreign` (`conversation_id`),
  KEY `messages_sender_id_foreign` (`sender_id`),
  CONSTRAINT `messages_conversation_id_foreign` FOREIGN KEY (`conversation_id`) REFERENCES `conversations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `messages_sender_id_foreign` FOREIGN KEY (`sender_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=63 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `messages`
--

LOCK TABLES `messages` WRITE;
/*!40000 ALTER TABLE `messages` DISABLE KEYS */;
INSERT INTO `messages` VALUES (1,1,5,'hello','text',NULL,'2026-05-12 09:23:55','2026-05-12 09:23:55'),(2,1,7,'hello how can i help you','text',NULL,'2026-05-12 09:47:47','2026-05-12 09:47:47'),(3,1,5,'as you seen i have a need from you to create a website for my company are you ready to get cahier de charge ?','text',NULL,'2026-05-12 09:49:06','2026-05-12 09:49:06'),(4,1,7,'yeah am ready','text',NULL,'2026-05-12 09:49:25','2026-05-12 09:49:25'),(5,1,5,'hello again','text',NULL,'2026-05-12 09:56:58','2026-05-12 09:56:58'),(6,1,5,'hello','text',NULL,'2026-05-12 10:06:53','2026-05-12 10:06:53'),(7,1,7,'hello , how cna i help you','text',NULL,'2026-05-12 10:07:55','2026-05-12 10:07:55'),(8,1,5,'i want you to do web site for me','text',NULL,'2026-05-12 10:43:40','2026-05-12 10:43:40'),(9,1,7,'okey when ?','text',NULL,'2026-05-12 10:46:20','2026-05-12 10:46:20'),(10,1,5,'when i told you','text',NULL,'2026-05-12 10:46:31','2026-05-12 10:46:31'),(11,1,7,'okeey','text',NULL,'2026-05-12 10:51:54','2026-05-12 10:51:54'),(12,1,5,'ok','text',NULL,'2026-05-13 06:39:52','2026-05-13 06:39:52'),(13,1,5,'yes','text',NULL,'2026-05-13 06:40:00','2026-05-13 06:40:00'),(14,1,7,'body','text',NULL,'2026-05-13 06:45:01','2026-05-13 06:45:01'),(15,1,7,'yes','text',NULL,'2026-05-13 06:45:10','2026-05-13 06:45:10'),(16,1,5,'I have created a contract for this project. Please review and accept it.','contract','{\"price\": \"20.00\", \"status\": \"pending\", \"contract_id\": 1}','2026-05-13 07:40:05','2026-05-13 07:40:05'),(17,1,5,'I have created a contract for this project. Please review and accept it.','contract','{\"price\": \"20.00\", \"status\": \"active\", \"contract_id\": 2}','2026-05-13 07:45:41','2026-05-13 07:45:47'),(18,1,5,'I have created a contract for this project. Please review and accept it.','contract','{\"price\": \"20.00\", \"status\": \"cancelled\", \"contract_id\": 3}','2026-05-13 07:46:12','2026-05-13 07:46:17'),(19,1,5,'I have created a contract for this project. Please review and accept it.','contract','{\"price\": \"20.00\", \"status\": \"active\", \"end_date\": \"2026-06-22\", \"start_date\": \"2026-05-14\", \"contract_id\": 4, \"project_title\": \"tredfsa\"}','2026-05-13 07:49:37','2026-05-13 07:49:53'),(20,1,5,'I have created a contract for this project. Please review and accept it.','contract','{\"price\": \"20.00\", \"status\": \"active\", \"end_date\": null, \"start_date\": \"2027-12-12\", \"contract_id\": 5, \"project_title\": \"tredfsa\", \"payment_status\": \"unpaid\"}','2026-05-16 06:13:09','2026-05-16 06:13:19'),(21,3,2,'hello','text',NULL,'2026-10-07 12:31:24','2026-10-07 12:31:24'),(22,3,6,'how are you','text',NULL,'2026-10-07 12:32:43','2026-10-07 12:32:43'),(23,3,2,'good u?','text',NULL,'2026-10-07 12:33:01','2026-10-07 12:33:01'),(24,3,2,'hii','text',NULL,'2026-11-17 09:29:05','2026-11-17 09:29:05'),(25,3,6,'how are you','text',NULL,'2026-11-17 09:29:55','2026-11-17 09:29:55'),(26,3,2,'good you ?','text',NULL,'2026-11-17 09:30:10','2026-11-17 09:30:10'),(27,3,2,'I have created a contract for this project. Please review and accept it.','contract','{\"price\": \"200.00\", \"status\": \"active\", \"end_date\": \"2026-11-21\", \"start_date\": \"2026-11-19\", \"contract_id\": 6, \"project_title\": \"idnei\", \"payment_status\": \"unpaid\"}','2026-11-17 09:30:43','2026-11-17 09:30:51'),(28,4,5,'hii','text',NULL,'2026-11-18 12:20:19','2026-11-18 12:20:19'),(29,4,6,'how are you','text',NULL,'2026-11-18 12:21:20','2026-11-18 12:21:20'),(30,1,5,'hii','text',NULL,'2026-11-18 12:24:15','2026-11-18 12:24:15'),(31,1,5,'hello','text',NULL,'2026-11-18 12:26:48','2026-11-18 12:26:48'),(32,6,5,'hii','text',NULL,'2026-11-18 12:27:21','2026-11-18 12:27:21'),(33,6,4,'how are you','text',NULL,'2026-11-18 12:27:39','2026-11-18 12:27:39'),(34,6,5,'I have created a contract for this project. Please review and accept it.','contract','{\"price\": \"13.00\", \"status\": \"active\", \"end_date\": \"2026-11-30\", \"start_date\": \"2026-11-18\", \"contract_id\": 7, \"project_title\": \"kmsjnxksma\", \"payment_status\": \"unpaid\"}','2026-11-18 12:28:50','2026-11-18 12:28:55'),(35,1,5,'hii','text',NULL,'2026-11-18 12:35:51','2026-11-18 12:35:51'),(36,4,5,'hii','text',NULL,'2026-11-18 12:35:56','2026-11-18 12:35:56'),(37,4,6,'hii','text',NULL,'2026-11-18 12:36:45','2026-11-18 12:36:45'),(38,4,5,'I have created a contract for this project. Please review and accept it.','contract','{\"price\": \"5.00\", \"status\": \"active\", \"end_date\": \"2026-11-25\", \"start_date\": \"2026-11-18\", \"contract_id\": 8, \"project_title\": \"jdhfxci y\", \"payment_status\": \"unpaid\"}','2026-11-18 12:36:57','2026-11-18 12:37:07'),(39,6,5,'hello','text',NULL,'2026-11-22 11:46:40','2026-11-22 11:46:40'),(40,6,4,'how are you','text',NULL,'2026-11-22 11:47:00','2026-11-22 11:47:00'),(41,6,5,'hello','text',NULL,'2026-11-22 11:54:50','2026-11-22 11:54:50'),(42,6,4,'how are you','text',NULL,'2026-11-22 11:55:05','2026-11-22 11:55:05'),(43,6,5,'great you','text',NULL,'2026-11-22 11:55:17','2026-11-22 11:55:17'),(44,6,4,'gret','text',NULL,'2026-11-22 11:55:22','2026-11-22 11:55:22'),(45,11,2,'hello','text',NULL,'2026-11-23 13:39:11','2026-11-23 13:39:11'),(46,11,5,'how are you','text',NULL,'2026-11-23 13:39:24','2026-11-23 13:39:24'),(47,11,2,'helo','text',NULL,'2026-11-23 13:40:06','2026-11-23 13:40:06'),(48,11,2,'helllleiowdsjof','text',NULL,'2026-11-23 13:40:43','2026-11-23 13:40:43'),(49,11,2,'I have created a contract for this project. Please review and accept it.','contract','{\"price\": \"50.00\", \"status\": \"active\", \"end_date\": \"2009-10-02\", \"start_date\": \"2006-10-20\", \"contract_id\": 9, \"project_title\": \"skjdzbxivbscef\", \"payment_status\": \"unpaid\"}','2026-11-23 13:42:11','2026-11-23 13:42:18'),(50,11,2,'hii','text',NULL,'2026-11-23 13:57:44','2026-11-23 13:57:44'),(51,11,2,'hellos','text',NULL,'2026-11-23 15:51:02','2026-11-23 15:51:02'),(52,11,5,'how are you','text',NULL,'2026-11-23 15:51:12','2026-11-23 15:51:12'),(53,11,2,'great','text',NULL,'2026-11-23 15:51:21','2026-11-23 15:51:21'),(54,11,2,'hii bitch','text',NULL,'2026-11-23 19:06:25','2026-11-23 19:06:25'),(55,11,5,'how are you','text',NULL,'2026-11-23 19:06:39','2026-11-23 19:06:39'),(56,11,2,'hreat you','text',NULL,'2026-11-23 19:06:48','2026-11-23 19:06:48'),(57,4,5,'hi','text',NULL,'2026-11-23 19:07:28','2026-11-23 19:07:28'),(58,11,2,'hii','text',NULL,'2026-11-23 19:07:48','2026-11-23 19:07:48'),(59,11,5,'hii','text',NULL,'2026-11-23 19:16:58','2026-11-23 19:16:58'),(60,11,5,'helo','text',NULL,'2026-11-23 19:17:08','2026-11-23 19:17:08'),(61,11,5,'h','text',NULL,'2026-11-23 19:17:28','2026-11-23 19:17:28'),(62,11,5,'kjnsd','text',NULL,'2026-11-23 19:17:56','2026-11-23 19:17:56');
/*!40000 ALTER TABLE `messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `migrations`
--

DROP TABLE IF EXISTS `migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `migrations` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `batch` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=35 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `migrations`
--

LOCK TABLES `migrations` WRITE;
/*!40000 ALTER TABLE `migrations` DISABLE KEYS */;
INSERT INTO `migrations` VALUES (1,'0001_01_01_000000_create_users_table',1),(2,'0001_01_01_000001_create_cache_table',1),(3,'0001_01_01_000002_create_jobs_table',1),(4,'2026_02_22_142858_create_personal_access_tokens_table',1),(5,'2026_03_08_173152_create_portfolios_table',1),(6,'2026_03_08_174724_add_date_and_skills_to_portfolios_table',1),(7,'2026_03_10_222758_add_verified_to_users_table',1),(8,'2026_04_26_203216_add_is_verified_to_portfolios_table',1),(9,'2026_05_02_152000_create_categories_table',1),(10,'2026_05_02_153000_skills',1),(11,'2026_05_02_153319_project_table',1),(12,'2026_05_05_055659_project_user_create',1),(13,'2026_05_05_062751_add_category_id_to_projects_table',2),(14,'2026_05_06_100317_ratings',3),(15,'2026_05_09_062228_change_bio_to_text_in_users_table',4),(16,'2026_05_09_070710_add_personal_info_to_users_table',5),(17,'2026_05_09_071705_add_client_settings_to_users_table',6),(18,'2026_05_09_082248_add_file_path_to_portfolios_table',7),(19,'2026_05_09_085713_add_metrics_to_portfolios_table',8),(20,'2026_05_09_085723_create_portfolio_likes_table',8),(21,'2026_05_09_111042_create_portfolio_attachments_table',9),(22,'2026_05_09_111100_remove_file_path_from_portfolios_table',9),(23,'2026_05_10_055317_create_wallets_table',10),(24,'2026_05_10_062212_create_project_workings_table',11),(25,'2026_05_11_061050_notifications_table',12),(26,'2026_05_12_094024_create_conversations_table',13),(27,'2026_05_12_094024_create_messages_table',13),(28,'2026_05_13_083344_create_contracts_table',14),(29,'2026_05_13_083602_add_type_to_messages_table',15),(30,'2026_05_16_070000_create_escrow_payments_table',16),(31,'2026_05_16_070001_create_payment_transactions_table',16),(32,'2026_05_16_070002_add_payment_fields_to_contracts_table',16),(33,'2026_11_23_132259_merge_duplicate_conversations',17),(34,'2026_11_23_132300_add_unique_constraint_to_conversations_table',17);
/*!40000 ALTER TABLE `migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `sender_id` bigint unsigned DEFAULT NULL,
  `type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `notifiable_type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `notifiable_id` bigint unsigned NOT NULL,
  `data` json DEFAULT NULL,
  `read_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `notifications_user_id_foreign` (`user_id`),
  KEY `notifications_sender_id_foreign` (`sender_id`),
  KEY `notifications_notifiable_type_notifiable_id_index` (`notifiable_type`,`notifiable_id`),
  CONSTRAINT `notifications_sender_id_foreign` FOREIGN KEY (`sender_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `notifications_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=96 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
INSERT INTO `notifications` VALUES (1,5,2,'new_offer','App\\Models\\Offer',11,'{\"message\": \"You received a new offer on your project\", \"project_id\": 4, \"offer_amount\": 250}','2026-05-10 23:00:00','2026-05-11 14:12:35','2026-05-11 14:12:35'),(2,5,7,'new_application','App\\Models\\Project',5,'{\"message\": \"New application for your project: refjuhwv\", \"project_id\": 5, \"offer_amount\": \"10\"}','2026-05-12 09:10:53','2026-05-12 09:09:58','2026-05-12 09:10:53'),(3,7,5,'portfolio_like','App\\Models\\Portfolio',9,'{\"message\": \"khalid liked your portfolio: jgsdvukfIHCD\", \"portfolio_id\": 9}','2026-05-12 09:12:15','2026-05-12 09:12:03','2026-05-12 09:12:15'),(4,7,5,'new_message','App\\Models\\Conversation',1,'{\"message\": \"New message from project owner: hello...\", \"project_id\": 6, \"conversation_id\": 1}','2026-05-12 09:27:08','2026-05-12 09:23:55','2026-05-12 09:27:08'),(5,5,7,'new_message','App\\Models\\Conversation',1,'{\"message\": \"New message: hello how can i help you...\", \"project_id\": 6, \"conversation_id\": 1}','2026-11-18 12:24:33','2026-05-12 09:47:47','2026-11-18 12:24:33'),(6,7,5,'new_message','App\\Models\\Conversation',1,'{\"message\": \"New message: as you seen i have a need from you to create a web...\", \"project_id\": 6, \"conversation_id\": 1}','2026-05-12 09:49:37','2026-05-12 09:49:06','2026-05-12 09:49:37'),(7,5,7,'new_message','App\\Models\\Conversation',1,'{\"message\": \"New message: yeah am ready...\", \"project_id\": 6, \"conversation_id\": 1}','2026-05-12 09:49:31','2026-05-12 09:49:25','2026-05-12 09:49:31'),(8,7,5,'new_message','App\\Models\\Conversation',1,'{\"message\": \"New message: hello again...\", \"project_id\": 6, \"conversation_id\": 1}','2026-05-12 09:57:16','2026-05-12 09:56:58','2026-05-12 09:57:16'),(9,5,7,'new_application','App\\Models\\Project',4,'{\"message\": \"New application for your project: tredfsa\", \"project_id\": 4, \"offer_amount\": \"20\"}','2026-05-12 10:06:43','2026-05-12 10:06:33','2026-05-12 10:06:43'),(10,7,5,'new_message','App\\Models\\Conversation',1,'{\"message\": \"New message: hello...\", \"project_id\": 4, \"conversation_id\": 2}','2026-05-12 10:07:13','2026-05-12 10:06:53','2026-05-12 10:07:13'),(11,5,7,'new_message','App\\Models\\Conversation',1,'{\"message\": \"New message: hello , how cna i help you...\", \"project_id\": 4, \"conversation_id\": 2}','2026-05-12 10:08:03','2026-05-12 10:07:56','2026-05-12 10:08:03'),(12,7,5,'new_message','App\\Models\\Conversation',1,'{\"message\": \"New message: i want you to do web site for me...\", \"project_id\": 4, \"conversation_id\": 2}','2026-05-12 10:43:53','2026-05-12 10:43:40','2026-05-12 10:43:53'),(13,5,7,'new_message','App\\Models\\Conversation',1,'{\"message\": \"New message: okey when ?...\", \"project_id\": 4, \"conversation_id\": 2}','2026-05-12 10:52:03','2026-05-12 10:46:20','2026-05-12 10:52:03'),(14,7,5,'new_message','App\\Models\\Conversation',1,'{\"message\": \"New message: when i told you...\", \"project_id\": 4, \"conversation_id\": 2}','2026-05-12 10:51:51','2026-05-12 10:46:31','2026-05-12 10:51:51'),(15,5,7,'new_message','App\\Models\\Conversation',1,'{\"message\": \"New message: okeey...\", \"project_id\": 4, \"conversation_id\": 2}','2026-05-13 06:44:51','2026-05-12 10:51:54','2026-05-13 06:44:51'),(16,7,5,'portfolio_like','App\\Models\\Portfolio',10,'{\"message\": \"khalid liked your portfolio: dfsa\", \"portfolio_id\": 10}','2026-05-12 10:52:39','2026-05-12 10:52:31','2026-05-12 10:52:39'),(17,7,5,'portfolio_like','App\\Models\\Portfolio',10,'{\"message\": \"khalid liked your portfolio: dfsa\", \"portfolio_id\": 10}','2026-05-12 10:54:18','2026-05-12 10:54:06','2026-05-12 10:54:18'),(18,7,8,'project_approved','App\\Models\\Project',7,'{\"message\": \"Your project \\\"skdbzkhcbwdasjn\\\" has been approved!\", \"project_id\": 7}','2026-05-12 10:57:41','2026-05-12 10:57:31','2026-05-12 10:57:41'),(19,7,8,'project_approved','App\\Models\\Project',8,'{\"message\": \"Your project \\\"kjhsndzx\\\" has been approved!\", \"project_id\": 8}','2026-05-12 11:02:18','2026-05-12 11:02:12','2026-05-12 11:02:18'),(20,7,8,'portfolio_like','App\\Models\\Portfolio',9,'{\"message\": \"simo liked your portfolio: jgsdvukfIHCD\", \"portfolio_id\": 9}','2026-05-12 11:07:20','2026-05-12 11:02:34','2026-05-12 11:07:20'),(21,7,8,'portfolio_like','App\\Models\\Portfolio',10,'{\"message\": \"simo liked your portfolio: dfsa\", \"portfolio_id\": 10}','2026-05-12 11:07:20','2026-05-12 11:07:12','2026-05-12 11:07:20'),(22,5,8,'project_rejected','App\\Models\\Project',9,'{\"message\": \"Your project \\\"kjendai\\\" has been rejected.\", \"project_id\": 9}','2026-05-12 11:15:42','2026-05-12 11:08:27','2026-05-12 11:15:42'),(23,7,8,'project_approved','App\\Models\\Project',10,'{\"message\": \"Your project \\\"jdjsnax\\\" has been approved!\", \"project_id\": 10}','2026-05-12 11:09:09','2026-05-12 11:09:02','2026-05-12 11:09:09'),(24,7,8,'project_approved','App\\Models\\Project',11,'{\"message\": \"Your project \\\"ksdmxjk\\\" has been approved!\", \"project_id\": 11}','2026-05-12 11:12:53','2026-05-12 11:12:45','2026-05-12 11:12:53'),(25,7,8,'project_rejected','App\\Models\\Project',12,'{\"message\": \"Your project \\\"lkmdsjnd\\\" has been rejected.\", \"project_id\": 12}','2026-05-12 11:13:59','2026-05-12 11:13:42','2026-05-12 11:13:59'),(26,5,8,'project_approved','App\\Models\\Project',13,'{\"message\": \"Your project \\\"ljnsdlihniduhnwi\\\" has been approved!\", \"project_id\": 13}','2026-05-12 11:15:58','2026-05-12 11:15:51','2026-05-12 11:15:58'),(27,5,7,'new_application','App\\Models\\Project',13,'{\"message\": \"New application for your project: ljnsdlihniduhnwi\", \"project_id\": 13, \"offer_amount\": \"50\"}','2026-05-12 11:16:59','2026-05-12 11:16:52','2026-05-12 11:16:59'),(28,5,8,'project_approved','App\\Models\\Project',14,'{\"message\": \"Your project \\\"kmsjnxksma\\\" has been approved!\", \"project_id\": 14}','2026-05-12 11:25:12','2026-05-12 11:24:54','2026-05-12 11:25:12'),(29,5,7,'new_application','App\\Models\\Project',14,'{\"message\": \"New application for your project: kmsjnxksma\", \"project_id\": 14, \"offer_amount\": \"30\"}','2026-05-12 11:25:48','2026-05-12 11:25:30','2026-05-12 11:25:48'),(30,5,8,'project_approved','App\\Models\\Project',15,'{\"message\": \"Your project \\\"ljkerjdjk\\\" has been approved!\", \"project_id\": 15}','2026-05-12 11:28:34','2026-05-12 11:28:01','2026-05-12 11:28:34'),(31,5,7,'new_application','App\\Models\\Project',15,'{\"message\": \"New application for your project: ljkerjdjk\", \"project_id\": 15, \"offer_amount\": \"30\"}','2026-05-12 11:28:34','2026-05-12 11:28:26','2026-05-12 11:28:34'),(32,7,5,'new_message','App\\Models\\Conversation',1,'{\"message\": \"New message: ok...\", \"project_id\": 4, \"conversation_id\": 2}','2026-05-13 06:44:21','2026-05-13 06:39:52','2026-05-13 06:44:21'),(33,7,5,'new_message','App\\Models\\Conversation',1,'{\"message\": \"New message: yes...\", \"project_id\": 4, \"conversation_id\": 2}','2026-10-07 12:16:41','2026-05-13 06:40:00','2026-10-07 12:16:41'),(34,5,7,'portfolio_like','App\\Models\\Portfolio',2,'{\"message\": \"MA-SPOTIFY liked your portfolio: web site motors\", \"portfolio_id\": 2}','2026-05-13 06:40:40','2026-05-13 06:40:36','2026-05-13 06:40:40'),(35,5,7,'portfolio_like','App\\Models\\Portfolio',2,'{\"message\": \"MA-SPOTIFY liked your portfolio: web site motors\", \"portfolio_id\": 2}','2026-05-13 06:44:36','2026-05-13 06:44:32','2026-05-13 06:44:36'),(36,5,7,'new_message','App\\Models\\Conversation',1,'{\"message\": \"New message: body...\", \"project_id\": 4, \"conversation_id\": 2}','2026-05-13 06:45:05','2026-05-13 06:45:01','2026-05-13 06:45:05'),(37,5,7,'new_message','App\\Models\\Conversation',1,'{\"message\": \"New message: yes...\", \"project_id\": 4, \"conversation_id\": 2}','2026-11-18 12:20:24','2026-05-13 06:45:10','2026-11-18 12:20:24'),(38,5,7,'contract_accepted','App\\Models\\Contract',2,'{\"message\": \"Your contract for \\\"tredfsa\\\" has been accepted!\", \"project_id\": 4, \"contract_id\": 2}','2026-05-13 08:16:24','2026-05-13 07:45:47','2026-05-13 08:16:24'),(39,5,7,'contract_accepted','App\\Models\\Contract',4,'{\"message\": \"Your contract for \\\"tredfsa\\\" has been accepted!\", \"project_id\": 4, \"contract_id\": 4}','2026-05-13 08:16:26','2026-05-13 07:49:53','2026-05-13 08:16:26'),(40,5,7,'contract_accepted','App\\Models\\Contract',5,'{\"message\": \"Your contract for \\\"tredfsa\\\" has been accepted!\", \"project_id\": 4, \"contract_id\": 5}','2026-05-16 06:53:45','2026-05-16 06:13:19','2026-05-16 06:53:45'),(41,2,8,'project_approved','App\\Models\\Project',16,'{\"message\": \"Your project \\\"idnei\\\" has been approved!\", \"project_id\": 16}','2026-10-07 12:28:29','2026-10-07 12:28:13','2026-10-07 12:28:29'),(42,2,6,'new_application','App\\Models\\Project',16,'{\"message\": \"New application for your project: idnei\", \"project_id\": 16, \"offer_amount\": \"10\"}','2026-10-07 12:31:15','2026-10-07 12:30:55','2026-10-07 12:31:15'),(43,6,2,'new_message','App\\Models\\Conversation',3,'{\"message\": \"New message: hello...\", \"project_id\": 16, \"conversation_id\": 3}','2026-10-07 12:31:39','2026-10-07 12:31:24','2026-10-07 12:31:39'),(44,2,6,'new_message','App\\Models\\Conversation',3,'{\"message\": \"New message: how are you...\", \"project_id\": 16, \"conversation_id\": 3}','2026-10-07 12:32:53','2026-10-07 12:32:43','2026-10-07 12:32:53'),(45,6,2,'new_message','App\\Models\\Conversation',3,'{\"message\": \"New message: good u?...\", \"project_id\": 16, \"conversation_id\": 3}','2026-10-07 12:33:31','2026-10-07 12:33:01','2026-10-07 12:33:31'),(46,6,2,'new_message','App\\Models\\Conversation',3,'{\"message\": \"New message: hii...\", \"project_id\": 16, \"conversation_id\": 3}','2026-11-17 09:29:42','2026-11-17 09:29:05','2026-11-17 09:29:42'),(47,2,6,'new_message','App\\Models\\Conversation',3,'{\"message\": \"New message: how are you...\", \"project_id\": 16, \"conversation_id\": 3}','2026-11-17 09:38:19','2026-11-17 09:29:55','2026-11-17 09:38:19'),(48,6,2,'new_message','App\\Models\\Conversation',3,'{\"message\": \"New message: good you ?...\", \"project_id\": 16, \"conversation_id\": 3}','2026-11-17 09:30:22','2026-11-17 09:30:10','2026-11-17 09:30:22'),(49,2,6,'contract_accepted','App\\Models\\Contract',6,'{\"message\": \"Your contract for \\\"idnei\\\" has been accepted!\", \"project_id\": 16, \"contract_id\": 6}','2026-11-17 09:31:15','2026-11-17 09:30:51','2026-11-17 09:31:15'),(50,6,5,'portfolio_like','App\\Models\\Portfolio',8,'{\"message\": \"khalid liked your portfolio: oishjcui\", \"portfolio_id\": 8}','2026-11-17 10:21:21','2026-11-17 09:59:55','2026-11-17 10:21:21'),(51,5,6,'new_application','App\\Models\\Project',14,'{\"message\": \"New application for your project: kmsjnxksma\", \"project_id\": 14, \"offer_amount\": \"211\"}','2026-11-18 12:24:11','2026-11-18 12:18:10','2026-11-18 12:24:11'),(52,6,5,'new_message','App\\Models\\Conversation',4,'{\"message\": \"New message: hii...\", \"project_id\": 14, \"conversation_id\": 4}','2026-11-18 12:34:14','2026-11-18 12:20:19','2026-11-18 12:34:14'),(53,5,6,'new_message','App\\Models\\Conversation',4,'{\"message\": \"New message: how are you...\", \"project_id\": 14, \"conversation_id\": 4}','2026-11-18 12:24:03','2026-11-18 12:21:20','2026-11-18 12:24:03'),(54,7,5,'new_message','App\\Models\\Conversation',1,'{\"message\": \"New message: hii...\", \"project_id\": 14, \"conversation_id\": 5}',NULL,'2026-11-18 12:24:15','2026-11-18 12:24:15'),(55,5,4,'new_application','App\\Models\\Project',14,'{\"message\": \"New application for your project: kmsjnxksma\", \"project_id\": 14, \"offer_amount\": \"12\"}','2026-11-18 12:26:43','2026-11-18 12:26:31','2026-11-18 12:26:43'),(56,7,5,'new_message','App\\Models\\Conversation',1,'{\"message\": \"New message: hello...\", \"project_id\": 14, \"conversation_id\": 5}',NULL,'2026-11-18 12:26:48','2026-11-18 12:26:48'),(57,4,5,'new_message','App\\Models\\Conversation',6,'{\"message\": \"New message: hii...\", \"project_id\": 14, \"conversation_id\": 6}','2026-11-18 12:27:32','2026-11-18 12:27:21','2026-11-18 12:27:32'),(58,5,4,'new_message','App\\Models\\Conversation',6,'{\"message\": \"New message: how are you...\", \"project_id\": 14, \"conversation_id\": 6}','2026-11-18 12:27:49','2026-11-18 12:27:39','2026-11-18 12:27:49'),(59,5,4,'contract_accepted','App\\Models\\Contract',7,'{\"message\": \"Your contract for \\\"kmsjnxksma\\\" has been accepted!\", \"project_id\": 14, \"contract_id\": 7}','2026-11-22 11:46:29','2026-11-18 12:28:55','2026-11-22 11:46:29'),(60,5,6,'new_application','App\\Models\\Project',15,'{\"message\": \"New application for your project: ljkerjdjk\", \"project_id\": 15, \"offer_amount\": \"6\"}','2026-11-18 12:36:06','2026-11-18 12:29:29','2026-11-18 12:36:06'),(61,5,6,'new_application','App\\Models\\Project',6,'{\"message\": \"New application for your project: jdhfxci y\", \"project_id\": 6, \"offer_amount\": \"5\"}','2026-11-18 12:35:03','2026-11-18 12:29:50','2026-11-18 12:35:03'),(62,7,5,'new_message','App\\Models\\Conversation',1,'{\"message\": \"New message: hii...\", \"project_id\": 6, \"conversation_id\": 1}',NULL,'2026-11-18 12:35:51','2026-11-18 12:35:51'),(63,6,5,'new_message','App\\Models\\Conversation',4,'{\"message\": \"New message: hii...\", \"project_id\": 6, \"conversation_id\": 7}','2026-11-18 12:36:17','2026-11-18 12:35:56','2026-11-18 12:36:17'),(64,5,6,'new_message','App\\Models\\Conversation',4,'{\"message\": \"New message: hii...\", \"project_id\": 6, \"conversation_id\": 7}','2026-11-22 11:51:22','2026-11-18 12:36:45','2026-11-22 11:51:22'),(65,5,6,'contract_accepted','App\\Models\\Contract',8,'{\"message\": \"Your contract for \\\"jdhfxci y\\\" has been accepted!\", \"project_id\": 6, \"contract_id\": 8}','2026-11-22 11:46:18','2026-11-18 12:37:07','2026-11-22 11:46:18'),(66,5,4,'new_application','App\\Models\\Project',15,'{\"message\": \"New application for your project: ljkerjdjk\", \"project_id\": 15, \"offer_amount\": \"10\"}','2026-11-22 11:46:32','2026-11-22 11:46:05','2026-11-22 11:46:32'),(67,4,5,'new_message','App\\Models\\Conversation',6,'{\"message\": \"New message: hello...\", \"project_id\": 15, \"conversation_id\": 8}','2026-11-22 11:46:54','2026-11-22 11:46:40','2026-11-22 11:46:54'),(68,5,4,'new_message','App\\Models\\Conversation',6,'{\"message\": \"New message: how are you...\", \"project_id\": 15, \"conversation_id\": 8}','2026-11-22 11:47:08','2026-11-22 11:47:00','2026-11-22 11:47:08'),(69,4,5,'new_message','App\\Models\\Conversation',6,'{\"message\": \"New message: hello...\", \"project_id\": 15, \"conversation_id\": 8}','2026-11-22 11:54:58','2026-11-22 11:54:50','2026-11-22 11:54:58'),(70,5,4,'new_message','App\\Models\\Conversation',6,'{\"message\": \"New message: how are you...\", \"project_id\": 15, \"conversation_id\": 8}','2026-11-22 11:55:10','2026-11-22 11:55:05','2026-11-22 11:55:10'),(71,4,5,'new_message','App\\Models\\Conversation',6,'{\"message\": \"New message: great you...\", \"project_id\": 15, \"conversation_id\": 8}','2026-11-22 12:03:44','2026-11-22 11:55:17','2026-11-22 12:03:44'),(72,5,4,'new_message','App\\Models\\Conversation',6,'{\"message\": \"New message: gret...\", \"project_id\": 15, \"conversation_id\": 8}','2026-11-22 11:57:17','2026-11-22 11:55:22','2026-11-22 11:57:17'),(73,5,8,'portfolio_like','App\\Models\\Portfolio',2,'{\"message\": \"simo liked your portfolio: web site motors\", \"portfolio_id\": 2}','2026-11-22 12:47:50','2026-11-22 12:47:46','2026-11-22 12:47:50'),(74,2,8,'project_approved','App\\Models\\Project',17,'{\"message\": \"Your project \\\"skjdzbxivbscef\\\" has been approved!\", \"project_id\": 17}','2026-11-23 13:38:21','2026-11-23 13:37:57','2026-11-23 13:38:21'),(75,2,5,'new_application','App\\Models\\Project',17,'{\"message\": \"New application for your project: skjdzbxivbscef\", \"project_id\": 17, \"offer_amount\": \"20\"}','2026-11-23 13:39:06','2026-11-23 13:38:46','2026-11-23 13:39:06'),(76,5,2,'new_message','App\\Models\\Conversation',11,'{\"message\": \"New message: hello...\", \"project_id\": 17, \"conversation_id\": 11}','2026-11-23 13:39:18','2026-11-23 13:39:11','2026-11-23 13:39:18'),(77,2,5,'new_message','App\\Models\\Conversation',11,'{\"message\": \"New message: how are you...\", \"project_id\": 17, \"conversation_id\": 11}','2026-11-23 13:57:58','2026-11-23 13:39:24','2026-11-23 13:57:58'),(78,5,2,'new_message','App\\Models\\Conversation',11,'{\"message\": \"New message: helo...\", \"project_id\": 17, \"conversation_id\": 11}','2026-11-23 13:40:12','2026-11-23 13:40:06','2026-11-23 13:40:12'),(79,5,2,'new_message','App\\Models\\Conversation',11,'{\"message\": \"New message: helllleiowdsjof...\", \"project_id\": 17, \"conversation_id\": 11}','2026-11-23 13:42:15','2026-11-23 13:40:43','2026-11-23 13:42:15'),(80,2,5,'contract_accepted','App\\Models\\Contract',9,'{\"message\": \"Your contract for \\\"skjdzbxivbscef\\\" has been accepted!\", \"project_id\": 17, \"contract_id\": 9}','2026-11-23 13:42:31','2026-11-23 13:42:18','2026-11-23 13:42:31'),(81,5,2,'new_message','App\\Models\\Conversation',11,'{\"message\": \"New message: hii...\", \"project_id\": 17, \"conversation_id\": 11}','2026-11-23 18:58:05','2026-11-23 13:57:44','2026-11-23 18:58:05'),(82,2,8,'project_approved','App\\Models\\Project',18,'{\"message\": \"Your project \\\"kwjendkjned\\\" has been approved!\", \"project_id\": 18}','2026-11-23 15:41:09','2026-11-23 15:38:22','2026-11-23 15:41:09'),(83,2,5,'new_application','App\\Models\\Project',18,'{\"message\": \"New application for your project: kwjendkjned\", \"project_id\": 18, \"offer_amount\": \"20\"}','2026-11-23 15:42:44','2026-11-23 15:40:55','2026-11-23 15:42:44'),(84,5,2,'new_message','App\\Models\\Conversation',11,'{\"message\": \"New message: hellos...\", \"project_id\": 18, \"conversation_id\": 11}','2026-11-23 15:51:07','2026-11-23 15:51:02','2026-11-23 15:51:07'),(85,2,5,'new_message','App\\Models\\Conversation',11,'{\"message\": \"New message: how are you...\", \"project_id\": 17, \"conversation_id\": 11}','2026-11-23 15:51:16','2026-11-23 15:51:12','2026-11-23 15:51:16'),(86,5,2,'new_message','App\\Models\\Conversation',11,'{\"message\": \"New message: great...\", \"project_id\": 17, \"conversation_id\": 11}','2026-11-23 15:51:36','2026-11-23 15:51:21','2026-11-23 15:51:36'),(87,5,2,'new_message','App\\Models\\Conversation',11,'{\"message\": \"New message: hii bitch...\", \"project_id\": 18, \"conversation_id\": 11}','2026-11-23 19:06:33','2026-11-23 19:06:25','2026-11-23 19:06:33'),(88,2,5,'new_message','App\\Models\\Conversation',11,'{\"message\": \"New message: how are you...\", \"project_id\": 17, \"conversation_id\": 11}','2026-11-23 19:06:44','2026-11-23 19:06:39','2026-11-23 19:06:44'),(89,5,2,'new_message','App\\Models\\Conversation',11,'{\"message\": \"New message: hreat you...\", \"project_id\": 17, \"conversation_id\": 11}','2026-11-23 19:08:01','2026-11-23 19:06:48','2026-11-23 19:08:01'),(90,6,5,'new_message','App\\Models\\Conversation',4,'{\"message\": \"New message: hi...\", \"project_id\": 14, \"conversation_id\": 4}',NULL,'2026-11-23 19:07:28','2026-11-23 19:07:28'),(91,5,2,'new_message','App\\Models\\Conversation',11,'{\"message\": \"New message: hii...\", \"project_id\": 17, \"conversation_id\": 11}','2026-11-23 19:08:02','2026-11-23 19:07:48','2026-11-23 19:08:02'),(92,2,5,'new_message','App\\Models\\Conversation',11,'{\"message\": \"New message: hii...\", \"project_id\": 17, \"conversation_id\": 11}','2026-11-23 19:17:15','2026-11-23 19:16:58','2026-11-23 19:17:15'),(93,2,5,'new_message','App\\Models\\Conversation',11,'{\"message\": \"New message: helo...\", \"project_id\": 17, \"conversation_id\": 11}','2026-11-23 19:17:15','2026-11-23 19:17:09','2026-11-23 19:17:15'),(94,2,5,'new_message','App\\Models\\Conversation',11,'{\"message\": \"New message: h...\", \"project_id\": 17, \"conversation_id\": 11}','2026-11-23 19:17:36','2026-11-23 19:17:28','2026-11-23 19:17:36'),(95,2,5,'new_message','App\\Models\\Conversation',11,'{\"message\": \"New message: kjnsd...\", \"project_id\": 17, \"conversation_id\": 11}','2026-11-23 19:18:00','2026-11-23 19:17:56','2026-11-23 19:18:00');
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_reset_tokens`
--

DROP TABLE IF EXISTS `password_reset_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_reset_tokens`
--

LOCK TABLES `password_reset_tokens` WRITE;
/*!40000 ALTER TABLE `password_reset_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `password_reset_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payment_transactions`
--

DROP TABLE IF EXISTS `payment_transactions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payment_transactions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `contract_id` bigint unsigned DEFAULT NULL,
  `escrow_payment_id` bigint unsigned DEFAULT NULL,
  `type` enum('escrow_deposit','escrow_release','refund','withdrawal','platform_fee') COLLATE utf8mb4_unicode_ci NOT NULL,
  `amount` decimal(15,2) NOT NULL,
  `direction` enum('credit','debit') COLLATE utf8mb4_unicode_ci NOT NULL,
  `balance_after` decimal(15,2) DEFAULT NULL,
  `stripe_transaction_id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `payment_transactions_escrow_payment_id_foreign` (`escrow_payment_id`),
  KEY `payment_transactions_user_id_type_index` (`user_id`,`type`),
  KEY `payment_transactions_contract_id_index` (`contract_id`),
  CONSTRAINT `payment_transactions_contract_id_foreign` FOREIGN KEY (`contract_id`) REFERENCES `contracts` (`id`) ON DELETE SET NULL,
  CONSTRAINT `payment_transactions_escrow_payment_id_foreign` FOREIGN KEY (`escrow_payment_id`) REFERENCES `escrow_payments` (`id`) ON DELETE SET NULL,
  CONSTRAINT `payment_transactions_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payment_transactions`
--

LOCK TABLES `payment_transactions` WRITE;
/*!40000 ALTER TABLE `payment_transactions` DISABLE KEYS */;
/*!40000 ALTER TABLE `payment_transactions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `personal_access_tokens`
--

DROP TABLE IF EXISTS `personal_access_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `personal_access_tokens` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `tokenable_type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tokenable_id` bigint unsigned NOT NULL,
  `name` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `abilities` text COLLATE utf8mb4_unicode_ci,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`),
  KEY `personal_access_tokens_expires_at_index` (`expires_at`)
) ENGINE=InnoDB AUTO_INCREMENT=27 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `personal_access_tokens`
--

LOCK TABLES `personal_access_tokens` WRITE;
/*!40000 ALTER TABLE `personal_access_tokens` DISABLE KEYS */;
INSERT INTO `personal_access_tokens` VALUES (1,'App\\Models\\User',1,'auth_token','1cd0767c11969c45c44fad2bd25b5225b1c91be415a5e6fd20d4bccb0d20b041','[\"*\"]','2026-05-05 09:55:45',NULL,'2026-05-05 05:22:22','2026-05-05 09:55:45'),(2,'App\\Models\\User',2,'auth_token','9c33d10fd035f32d6dc9cfa458499abbcf6134d65011480bdf9f1363d8fe746b','[\"*\"]','2026-05-05 05:23:32',NULL,'2026-05-05 05:23:02','2026-05-05 05:23:32'),(3,'App\\Models\\User',2,'auth_token','50a8a83818bd80c2931218b49a71f3c4974c87d03b9b5738f4ba4dec951d4549','[\"*\"]','2026-05-05 07:24:16',NULL,'2026-05-05 05:23:42','2026-05-05 07:24:16'),(4,'App\\Models\\User',3,'auth_token','03aedee7c9667a7218e5237cbc1daa7774c045af2e46295061b8967601787afa','[\"*\"]','2026-05-06 06:23:12',NULL,'2026-05-05 07:25:06','2026-05-06 06:23:12'),(5,'App\\Models\\User',2,'auth_token','6c3cf280df3a6b8950ec34152eb899d20f1c54365a2198756b43b89ba79f31f5','[\"*\"]','2026-05-07 10:57:28',NULL,'2026-05-05 09:56:42','2026-05-07 10:57:28'),(6,'App\\Models\\User',2,'auth_token','c40c93b63065d2d00c039ce9ce39d8aa942c40c9aa97f74ed796e945d9f5f5ec','[\"*\"]','2026-05-06 06:23:52',NULL,'2026-05-06 06:23:48','2026-05-06 06:23:52'),(7,'App\\Models\\User',3,'auth_token','3fa33da417275c64a00393b3879a10de161d48abb3f85bb6d46cc23dce61cbdb','[\"*\"]','2026-05-07 06:12:06',NULL,'2026-05-06 06:24:28','2026-05-07 06:12:06'),(8,'App\\Models\\User',4,'auth_token','3e7aa468b894ef79ace77ab8f229f6b8f20d07276f6d96fda1827cead332dbf8','[\"*\"]','2026-05-07 07:24:23',NULL,'2026-05-07 07:11:04','2026-05-07 07:24:23'),(9,'App\\Models\\User',5,'auth_token','9517366fb3cc484c56dc0087194b87fc98a14280b2a376abc2da7de0aa129c06','[\"*\"]','2026-11-17 10:00:37',NULL,'2026-05-07 07:29:31','2026-11-17 10:00:37'),(10,'App\\Models\\User',6,'auth_token','1f6502538b6f62917773a193813865ccdf09a6543e154ed6f03e53ca1707663f','[\"*\"]','2026-05-09 11:07:22',NULL,'2026-05-07 10:57:55','2026-05-09 11:07:22'),(11,'App\\Models\\User',7,'auth_token','47757d783ad23cc3e961898adcac8423ddd66a0e85331bf286247b9287812544','[\"*\"]','2026-10-07 12:16:42',NULL,'2026-05-09 11:09:54','2026-10-07 12:16:42'),(12,'App\\Models\\User',8,'auth_token','169781094cd3be5733c6dd6bf7254325b6d5683012895391de4c085c9c49c573','[\"*\"]','2026-10-07 12:20:05',NULL,'2026-05-12 08:42:42','2026-10-07 12:20:05'),(13,'App\\Models\\User',2,'auth_token','20b4ef067dff7de8e48f1fe0ea95c783307425c5d6d825278ff50e6a52ed6e16','[\"*\"]','2026-11-18 12:19:44',NULL,'2026-10-07 12:25:39','2026-11-18 12:19:44'),(14,'App\\Models\\User',8,'auth_token','fbadc76336bca21f060d380f872a582fcd2dbcda66da20b4e95ac1fb5b306981','[\"*\"]','2026-10-07 12:28:42',NULL,'2026-10-07 12:27:41','2026-10-07 12:28:42'),(15,'App\\Models\\User',6,'auth_token','d4131f25ee4132dacb63c6fca7cc74eed83917db2006ec2b0cbf93030ef73d40','[\"*\"]','2026-11-18 15:18:08',NULL,'2026-10-07 12:29:29','2026-11-18 15:18:08'),(16,'App\\Models\\User',8,'auth_token','81ed21f8c24cca37ba6ea6a2a052d647bd0aed4601049301afa186a800a911f0','[\"*\"]','2026-11-18 12:25:22',NULL,'2026-11-17 10:23:13','2026-11-18 12:25:22'),(20,'App\\Models\\User',5,'auth_token','1d518d4fb801c00dd9e886b6accab47fa54c71d87635c9bda551b9434bb96083','[\"*\"]','2026-11-23 19:18:10',NULL,'2026-11-22 12:46:50','2026-11-23 19:18:10'),(23,'App\\Models\\User',2,'auth_token','c65e166119df68b6f032a5e3f8be0571d1aa6087a8e998109a9ae4c5aa145b82','[\"*\"]','2026-11-23 15:36:52',NULL,'2026-11-23 13:38:16','2026-11-23 15:36:52'),(26,'App\\Models\\User',2,'auth_token','0b8e01eec825f3e2e51aa482198b03068941a932ebbd6194527da2d3bf3bf946','[\"*\"]','2026-11-24 09:21:02',NULL,'2026-11-23 15:39:19','2026-11-24 09:21:02');
/*!40000 ALTER TABLE `personal_access_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `portfolio_attachments`
--

DROP TABLE IF EXISTS `portfolio_attachments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `portfolio_attachments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `portfolio_id` bigint unsigned NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `file_path` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_type` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `portfolio_attachments_portfolio_id_foreign` (`portfolio_id`),
  KEY `portfolio_attachments_user_id_foreign` (`user_id`),
  CONSTRAINT `portfolio_attachments_portfolio_id_foreign` FOREIGN KEY (`portfolio_id`) REFERENCES `portfolios` (`id`) ON DELETE CASCADE,
  CONSTRAINT `portfolio_attachments_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `portfolio_attachments`
--

LOCK TABLES `portfolio_attachments` WRITE;
/*!40000 ALTER TABLE `portfolio_attachments` DISABLE KEYS */;
INSERT INTO `portfolio_attachments` VALUES (4,7,5,'portfolios/files/h5dUPY8BsQO5PnPmMUBk_1778326875.jpeg','jpeg','2026-05-09 10:41:15','2026-05-09 10:41:15'),(5,8,6,'portfolios/files/DyQWy1k1s3p7SwiW7QfH_1778327385.jpeg','jpeg','2026-05-09 10:49:45','2026-05-09 10:49:45'),(6,9,7,'portfolios/files/9P7G0RI9CHHkcdAYg7Bp_1778328963.jpeg','jpeg','2026-05-09 11:16:03','2026-05-09 11:16:03');
/*!40000 ALTER TABLE `portfolio_attachments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `portfolio_likes`
--

DROP TABLE IF EXISTS `portfolio_likes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `portfolio_likes` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `portfolio_id` bigint unsigned NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `portfolio_likes_user_id_portfolio_id_unique` (`user_id`,`portfolio_id`),
  KEY `portfolio_likes_portfolio_id_foreign` (`portfolio_id`),
  CONSTRAINT `portfolio_likes_portfolio_id_foreign` FOREIGN KEY (`portfolio_id`) REFERENCES `portfolios` (`id`) ON DELETE CASCADE,
  CONSTRAINT `portfolio_likes_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `portfolio_likes`
--

LOCK TABLES `portfolio_likes` WRITE;
/*!40000 ALTER TABLE `portfolio_likes` DISABLE KEYS */;
INSERT INTO `portfolio_likes` VALUES (2,6,7,'2026-05-09 08:31:52','2026-05-09 08:31:52'),(3,6,2,'2026-05-09 08:47:20','2026-05-09 08:47:20'),(4,5,9,'2026-05-12 09:12:03','2026-05-12 09:12:03'),(6,5,10,'2026-05-12 10:54:06','2026-05-12 10:54:06'),(7,8,9,'2026-05-12 11:02:34','2026-05-12 11:02:34'),(8,8,10,'2026-05-12 11:07:12','2026-05-12 11:07:12'),(10,7,2,'2026-05-13 06:44:32','2026-05-13 06:44:32'),(11,5,8,'2026-11-17 09:59:55','2026-11-17 09:59:55'),(12,8,2,'2026-11-22 12:47:46','2026-11-22 12:47:46');
/*!40000 ALTER TABLE `portfolio_likes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `portfolios`
--

DROP TABLE IF EXISTS `portfolios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `portfolios` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `project_date` date DEFAULT NULL,
  `skills` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `image_path` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `likes_count` int unsigned NOT NULL DEFAULT '0',
  `views_count` int unsigned NOT NULL DEFAULT '0',
  `is_verified` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `portfolios_user_id_foreign` (`user_id`),
  CONSTRAINT `portfolios_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `portfolios`
--

LOCK TABLES `portfolios` WRITE;
/*!40000 ALTER TABLE `portfolios` DISABLE KEYS */;
INSERT INTO `portfolios` VALUES (1,3,'web site e comerce','kaiufiuxeynfrcyiretyist cihuodshudusisdmidosimo hisma= maia ana li kaun occhdsoido','2026-05-15','Vue.js,Angular','portfolios/6i5d5qXiB76fxHuxwlGY_1778142237.png',0,1,'YES','2026-05-07 07:23:57','2026-10-07 12:19:12'),(2,5,'web site motors','pwiesduyfichw','2026-05-06','CSS,HTML,Node.js','portfolios/hc5aF6qIrhupj9WidYqy_1778145081.png',3,5,'YES','2026-05-07 08:11:21','2026-11-22 12:47:46'),(4,3,'ecwdsa','cwdxsaadejywhcjndxjnzn hjasnj','2026-05-15','CSS,JavaScript','portfolios/sCWzeSPZIilMZaWH3GqV_1778155299.png',0,0,'ERROR','2026-05-07 11:01:39','2026-05-07 11:01:49'),(5,5,'e-commerce website','i used node js for this one an am so glade to be here','2026-05-21','CSS,JavaScript','portfolios/XpbjnbiDJ2b3DXrK0XUp_1778308644.png',0,0,'YES','2026-05-09 05:37:24','2026-05-09 05:37:29'),(6,5,'weoij','jsxmacdmjwre eiwjfiasmcljwshcibhwdygc vuh','2026-05-15','CSS,HTML,PHP','portfolios/SftOY0LG7S6H0KSwfLqS_1778319922.png',0,0,'PENDING','2026-05-09 05:39:22','2026-05-09 08:45:22'),(7,5,'house photo yes','sdZXOihcvg7atefdbshic',NULL,'UX Research,Wireframing','portfolios/PqptJoaGLCIm9dMICRJQ_1778308947.jpg',1,164,'NO','2026-05-09 05:42:27','2026-11-22 12:48:03'),(8,6,'oishjcui','iouewsdfneurcv','2026-05-16','CSS,JavaScript,React.js','portfolios/lBFqbxy3uQtnDhVZsQnY_1778327385.png',1,2,'YES','2026-05-09 10:49:45','2026-11-17 09:59:55'),(9,7,'jgsdvukfIHCD','kthguogdv','2026-05-15','JavaScript,CSS,React.js','portfolios/bGQBSlpdEuFUxGG4zR5h_1778328963.png',2,3,'YES','2026-05-09 11:16:03','2026-05-12 11:02:34'),(10,7,'dfsa','dsxzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzsda','2026-05-16','JavaScript,React.js','portfolios/J112rPXbt6viUaPBdps9_1778329062.jpeg',2,2,'NO','2026-05-09 11:17:42','2026-05-12 11:07:12');
/*!40000 ALTER TABLE `portfolios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `project_skill`
--

DROP TABLE IF EXISTS `project_skill`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `project_skill` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `project_id` bigint unsigned NOT NULL,
  `skill_id` bigint unsigned NOT NULL,
  PRIMARY KEY (`id`),
  KEY `project_skill_project_id_foreign` (`project_id`),
  KEY `project_skill_skill_id_foreign` (`skill_id`),
  CONSTRAINT `project_skill_project_id_foreign` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE,
  CONSTRAINT `project_skill_skill_id_foreign` FOREIGN KEY (`skill_id`) REFERENCES `skills` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=58 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `project_skill`
--

LOCK TABLES `project_skill` WRITE;
/*!40000 ALTER TABLE `project_skill` DISABLE KEYS */;
INSERT INTO `project_skill` VALUES (1,1,1),(2,1,3),(3,1,6),(4,2,1),(5,2,2),(6,2,4),(7,3,2),(8,3,1),(9,3,4),(10,4,1),(11,4,2),(12,4,4),(13,5,2),(14,5,1),(15,5,4),(16,6,1),(17,6,2),(18,7,2),(19,7,1),(20,7,4),(21,8,2),(22,8,1),(23,8,4),(24,9,2),(25,9,3),(26,9,4),(27,10,2),(28,10,4),(29,10,6),(30,11,1),(31,11,2),(32,11,5),(33,12,2),(34,12,5),(35,12,6),(36,12,4),(37,13,2),(38,13,4),(39,13,5),(40,14,2),(41,14,4),(42,15,1),(43,15,3),(44,15,4),(45,15,5),(46,16,2),(47,16,3),(48,16,4),(49,17,6),(50,17,10),(51,17,9),(52,17,8),(53,18,2),(54,18,3),(55,18,5),(56,18,6),(57,18,7);
/*!40000 ALTER TABLE `project_skill` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `project_user`
--

DROP TABLE IF EXISTS `project_user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `project_user` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `project_id` bigint unsigned NOT NULL,
  `status` enum('applied','accepted','rejected','cancelled') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'applied',
  `price_offer` decimal(10,2) DEFAULT NULL,
  `duration_days` int DEFAULT NULL,
  `cover_letter` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `project_user_user_id_project_id_unique` (`user_id`,`project_id`),
  KEY `project_user_project_id_foreign` (`project_id`),
  CONSTRAINT `project_user_project_id_foreign` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE,
  CONSTRAINT `project_user_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `project_user`
--

LOCK TABLES `project_user` WRITE;
/*!40000 ALTER TABLE `project_user` DISABLE KEYS */;
INSERT INTO `project_user` VALUES (1,1,1,'applied',300.00,5,'I am interested in this project and I can deliver high quality work.','2026-05-05 06:58:44','2026-05-05 06:58:44'),(2,2,1,'applied',450.00,7,'Experienced developer ready to start immediately.','2026-05-05 06:58:44','2026-05-05 06:58:44'),(3,3,2,'applied',60.00,50,'am eiwhdafcadjnjcdiods ewoihinckjefbiviv nscouherojnoksdcoijhdvoin sddsjeroijirijejsjkdskncnjisjwiejkmzkxiipwpjpwmcrjfherijpiwjdmcskjsdjweiowiosmdccijkecjl[sjidsjoiefovhohrfr','2026-05-05 07:45:00','2026-05-05 07:45:00'),(4,3,3,'rejected',90.00,3,'On the Project Details page, if the logged-in user has already submitted a proposal for this project, apply the following behavior:\n\nAutomatically scroll to the user’s own proposal using useRef when the page loads.\nThe user’s proposal must always be displayed first in the proposals list.\nThe user must be able to view full proposal details, including:\nFull cover letter (no truncation)\nPrice offer\nDuration (days)\n\nOther users’ proposals can remain truncated or displayed normally.\n\nThis behavior should only apply when the logged-in user has a proposal on the project.\n\nEnsure the scrolling is smooth, the UI remains consistent with the rest of the application, and the experience feels natural and user-friendly.','2026-05-06 06:11:39','2026-11-23 15:28:55'),(5,3,1,'applied',30.00,8,'On the My Offers page, display the user’s offers sorted by creation date.\n\nThe most recently created offer must appear first in the list.\n\nOrder the offers by created_at in descending order, so that newly submitted offers are always shown at the top.\n\nThis sorting should apply by default when the page loads and must work together with any existing filters (status, search, etc.).\n\nEnsure the UI remains consistent with the rest of the application’s design and behavior.','2026-05-06 06:25:12','2026-05-06 06:25:12'),(6,7,3,'accepted',30.00,90,'hfbuhsfbiofdjodncaijcajedjnzxj jendsj\noiwndscnlsjdnzcndsn','2026-05-10 05:08:57','2026-11-23 15:33:51'),(7,7,6,'rejected',50.00,9,'ewuhsjdiiuhncdsxhz','2026-05-12 08:44:30','2026-11-23 15:28:55'),(8,7,5,'applied',10.00,10,'kjbweudbbias','2026-05-12 09:09:58','2026-05-12 09:09:58'),(9,7,4,'accepted',20.00,10,'kjdnsxhjbhdcs','2026-05-12 10:06:33','2026-11-23 15:33:51'),(10,7,13,'applied',50.00,40,'i want that job please approve me','2026-05-12 11:16:52','2026-05-12 11:16:52'),(11,7,14,'rejected',30.00,1,'jrefdihdjudj','2026-05-12 11:25:30','2026-11-23 15:28:55'),(12,7,15,'applied',30.00,9,'jheduhsjd','2026-05-12 11:28:26','2026-05-12 11:28:26'),(13,6,16,'accepted',10.00,3,'i want really this project , because i had a experience semular lik this project i i finish him lik 2 days , because i have to , i wuld relly love to apply to this project','2026-10-07 12:30:55','2026-11-23 15:33:51'),(14,6,14,'rejected',211.00,29,'kmsdkj','2026-11-18 12:18:10','2026-11-23 15:28:55'),(15,4,14,'accepted',12.00,19,'kjndefihned.kaendf','2026-11-18 12:26:31','2026-11-23 15:33:51'),(16,6,15,'applied',6.00,19,'emdsjnisced','2026-11-18 12:29:29','2026-11-18 12:29:29'),(17,6,6,'accepted',5.00,90,'m erdf.khfl','2026-11-18 12:29:50','2026-11-23 15:33:51'),(18,4,15,'applied',10.00,10,'lsdnlljdsh','2026-11-22 11:46:05','2026-11-22 11:46:05'),(19,5,17,'accepted',20.00,8,'oddou;shivif','2026-11-23 13:38:46','2026-11-23 15:33:51'),(20,5,18,'applied',20.00,9,',msdjvireow','2026-11-23 15:40:55','2026-11-23 15:40:55');
/*!40000 ALTER TABLE `project_user` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `project_workings`
--

DROP TABLE IF EXISTS `project_workings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `project_workings` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `project_id` bigint unsigned NOT NULL,
  `freelancer_id` bigint unsigned NOT NULL,
  `client_id` bigint unsigned NOT NULL,
  `status` enum('in_progress','completed') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'in_progress',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `project_workings_project_id_foreign` (`project_id`),
  KEY `project_workings_freelancer_id_foreign` (`freelancer_id`),
  KEY `project_workings_client_id_foreign` (`client_id`),
  CONSTRAINT `project_workings_client_id_foreign` FOREIGN KEY (`client_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `project_workings_freelancer_id_foreign` FOREIGN KEY (`freelancer_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `project_workings_project_id_foreign` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `project_workings`
--

LOCK TABLES `project_workings` WRITE;
/*!40000 ALTER TABLE `project_workings` DISABLE KEYS */;
INSERT INTO `project_workings` VALUES (1,3,7,2,'in_progress',NULL,NULL);
/*!40000 ALTER TABLE `project_workings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `projects`
--

DROP TABLE IF EXISTS `projects`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `projects` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `category_id` bigint unsigned DEFAULT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('open','closed','in_progress','draft','submitted','under_review','completed','cancelled','rejected') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'submitted',
  `budget_min` decimal(10,2) DEFAULT NULL,
  `budget_max` decimal(10,2) DEFAULT NULL,
  `duration_days` int DEFAULT NULL,
  `deadline` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `projects_slug_unique` (`slug`),
  KEY `projects_user_id_foreign` (`user_id`),
  KEY `projects_category_id_foreign` (`category_id`),
  CONSTRAINT `projects_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL,
  CONSTRAINT `projects_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `projects`
--

LOCK TABLES `projects` WRITE;
/*!40000 ALTER TABLE `projects` DISABLE KEYS */;
INSERT INTO `projects` VALUES (1,2,12,'e-cmmerce website','e-cmmerce-website','This e-commerce platform is a modern online shopping solution designed to deliver a smooth, fast, and secure buying experience. It allows users to easily browse a wide range of products, compare items, and make purchases in just a few clicks.\n\nThe website features well-organized categories, a smart search system, and detailed product pages with high-quality images, prices, specifications, and customer reviews. Each product is presented clearly to help users make informed decisions.\n\nIt also includes a shopping cart system and a simplified checkout process with multiple payment options, ensuring a seamless and convenient purchasing experience from start to finish.\n\nBuilt with a responsive and user-friendly interface, the platform works perfectly across all devices, including mobile phones, tablets, and desktops.\n\nOverall, this e-commerce website aims to connect buyers and sellers efficiently while providing a reliable, modern, and enjoyable online shopping experience.','closed',20.00,500.00,40,NULL,'2026-05-05 05:24:39','2026-05-06 08:59:40'),(2,2,13,'edfzkh;jeg','edfzkhjeg','hkwegsiygfiyirgiywikbckzmfjhuwiweuogwqigyiyv','cancelled',20.00,50.00,40,NULL,'2026-05-05 05:36:39','2026-05-05 05:36:47'),(3,2,NULL,'hwgieyaf','hwgieyaf','zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz\nusedhewe\neusu','completed',400.00,600.00,10,NULL,'2026-05-05 06:40:38','2026-05-05 06:40:44'),(4,5,NULL,'tredfsa','tredfsa','reouhorhvnwn usdhvsnjmzjurmvmiv ekmsojdc','in_progress',20.00,100.00,40,NULL,'2026-05-10 04:57:06','2026-05-13 07:45:47'),(5,5,NULL,'refjuhwv','refjuhwv','jnfduyvfwbhyidsjhnhi soijom','open',40.00,50.00,20,NULL,'2026-05-10 04:59:04','2026-05-12 08:44:04'),(6,5,NULL,'jdhfxci y','jdhfxci-y','ijeifuhvryw jnrwshubielksd sdojnjcjkw\\\npsijdjicnjsd','in_progress',20.00,40.00,40,NULL,'2026-05-10 04:59:44','2026-11-18 12:37:07'),(7,7,NULL,'skdbzkhcbwdasjn','skdbzkhcbwdasjn','mn wd,jsb cjhwdbihdbn ;kbckwe','closed',20.00,50.00,30,NULL,'2026-05-12 10:57:20','2026-05-12 11:14:59'),(8,7,NULL,'kjhsndzx','kjhsndzx','jnasjhxkzjnxdbhbdx hhsdin','closed',25.00,250.00,40,NULL,'2026-05-12 11:01:58','2026-05-12 11:14:55'),(9,5,NULL,'kjendai','kjendai','nsx xjbshsdc\n odsibxkws djbids','rejected',20.00,40.00,12,NULL,'2026-05-12 11:08:20','2026-05-12 11:08:27'),(10,7,NULL,'jdjsnax','jdjsnax','zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz','closed',25.00,60.00,40,NULL,'2026-05-12 11:08:55','2026-05-12 11:14:51'),(11,7,NULL,'ksdmxjk','ksdmxjk','xxxxxxxxxxxxxxxxlkmocxnd\nojdjnvofedkifdv','closed',15.00,49.00,30,NULL,'2026-05-12 11:12:40','2026-05-12 11:14:48'),(12,7,NULL,'lkmdsjnd','lkmdsjnd','lkmdxojnjnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn','closed',15.00,50.00,40,NULL,'2026-05-12 11:13:33','2026-05-12 11:14:45'),(13,5,NULL,'ljnsdlihniduhnwi','ljnsdlihniduhnwi','kndlirnfsenjr\nefvnjfvbkvjfdkvfdhb','open',15.00,30.00,40,NULL,'2026-05-12 11:15:37','2026-05-12 11:15:50'),(14,5,NULL,'kmsjnxksma','kmsjnxksma','ojfejejncfjde deiajneojdjcdjnc odwjndck','in_progress',25.00,30.00,1,NULL,'2026-05-12 11:24:49','2026-11-18 12:28:55'),(15,5,NULL,'ljkerjdjk','ljkerjdjk','kjednbncdehbc w\ned nhedhbc','open',25.00,30.00,1,NULL,'2026-05-12 11:27:51','2026-05-12 11:28:01'),(16,2,NULL,'idnei','idnei','dbmsjbwcd ahawknmnbniijn jjjnn','in_progress',15.00,99.00,10,'2026-10-17','2026-10-07 12:26:35','2026-11-17 09:30:51'),(17,2,NULL,'skjdzbxivbscef','skjdzbxivbscef','khbdenukjsbha kjneifhdnscukruewrscljhrbcu','in_progress',20.00,500.00,10,'2026-11-27','2026-11-17 09:57:51','2026-11-23 13:42:18'),(18,2,NULL,'kwjendkjned','kwjendkjned','ms,nds,wsmdfiewgyuewbucburv  uh bih rwb iwr','open',200.00,5000000.00,30,'2026-11-27','2026-11-23 15:36:41','2026-11-23 15:38:22');
/*!40000 ALTER TABLE `projects` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ratings`
--

DROP TABLE IF EXISTS `ratings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ratings` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `project_id` bigint unsigned NOT NULL,
  `rater_id` bigint unsigned NOT NULL,
  `ratee_id` bigint unsigned NOT NULL,
  `rating_type` enum('client_to_freelancer','freelancer_to_client') COLLATE utf8mb4_unicode_ci NOT NULL,
  `overall_rating` decimal(3,2) NOT NULL DEFAULT '0.00',
  `professionalism` decimal(3,2) NOT NULL DEFAULT '0.00',
  `communication` decimal(3,2) NOT NULL DEFAULT '0.00',
  `quality` decimal(3,2) NOT NULL DEFAULT '0.00',
  `expertise` decimal(3,2) NOT NULL DEFAULT '0.00',
  `deadline` decimal(3,2) NOT NULL DEFAULT '0.00',
  `repeat_hire` decimal(3,2) NOT NULL DEFAULT '0.00',
  `review_text` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ratings_project_id_rater_id_ratee_id_unique` (`project_id`,`rater_id`,`ratee_id`),
  KEY `ratings_rater_id_foreign` (`rater_id`),
  KEY `ratings_ratee_id_foreign` (`ratee_id`),
  CONSTRAINT `ratings_project_id_foreign` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ratings_ratee_id_foreign` FOREIGN KEY (`ratee_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ratings_rater_id_foreign` FOREIGN KEY (`rater_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ratings`
--

LOCK TABLES `ratings` WRITE;
/*!40000 ALTER TABLE `ratings` DISABLE KEYS */;
INSERT INTO `ratings` VALUES (1,1,2,5,'client_to_freelancer',4.90,5.00,5.00,4.90,4.90,4.80,4.90,'Very professional freelancer and excellent communication.','2026-05-07 07:50:02','2026-05-07 07:50:02'),(2,2,2,5,'client_to_freelancer',3.00,1.00,3.00,3.90,2.90,5.00,3.00,'Very professional freelancer and excellent communication.','2026-05-07 09:15:23','2026-05-07 09:15:23');
/*!40000 ALTER TABLE `ratings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sessions`
--

DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sessions` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint unsigned DEFAULT NULL,
  `ip_address` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` text COLLATE utf8mb4_unicode_ci,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_activity` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sessions_user_id_index` (`user_id`),
  KEY `sessions_last_activity_index` (`last_activity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sessions`
--

LOCK TABLES `sessions` WRITE;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `skills`
--

DROP TABLE IF EXISTS `skills`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `skills` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `category_id` bigint unsigned NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `skills_category_id_foreign` (`category_id`),
  CONSTRAINT `skills_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=77 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `skills`
--

LOCK TABLES `skills` WRITE;
/*!40000 ALTER TABLE `skills` DISABLE KEYS */;
INSERT INTO `skills` VALUES (1,'HTML',1,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(2,'CSS',1,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(3,'JavaScript',1,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(4,'React.js',1,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(5,'Vue.js',1,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(6,'Angular',1,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(7,'Node.js',1,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(8,'PHP',1,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(9,'Laravel',1,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(10,'Symfony',1,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(11,'WordPress',1,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(12,'API Development',1,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(13,'RESTful APIs',1,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(14,'GraphQL',1,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(15,'Full Stack Development',1,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(16,'UI Design',2,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(17,'UX Research',2,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(18,'Wireframing',2,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(19,'Prototyping',2,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(20,'Figma',2,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(21,'Adobe XD',2,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(22,'Photoshop',2,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(23,'Illustrator',2,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(24,'Design Systems',2,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(25,'User Flow Design',2,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(26,'Flutter',3,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(27,'React Native',3,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(28,'Android (Java/Kotlin)',3,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(29,'iOS (Swift)',3,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(30,'Mobile UI Design',3,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(31,'MySQL',4,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(32,'PostgreSQL',4,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(33,'MongoDB',4,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(34,'Firebase',4,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(35,'Database Design',4,'2026-05-05 05:06:56','2026-05-05 05:06:56'),(36,'SQL Queries',4,'2026-05-05 05:06:57','2026-05-05 05:06:57'),(37,'Authentication Systems',4,'2026-05-05 05:06:57','2026-05-05 05:06:57'),(38,'CRUD Operations',4,'2026-05-05 05:06:57','2026-05-05 05:06:57'),(39,'HTML',1,'2026-05-05 05:08:12','2026-05-05 05:08:12'),(40,'CSS',1,'2026-05-05 05:08:12','2026-05-05 05:08:12'),(41,'JavaScript',1,'2026-05-05 05:08:12','2026-05-05 05:08:12'),(42,'React.js',1,'2026-05-05 05:08:12','2026-05-05 05:08:12'),(43,'Vue.js',1,'2026-05-05 05:08:12','2026-05-05 05:08:12'),(44,'Angular',1,'2026-05-05 05:08:12','2026-05-05 05:08:12'),(45,'Node.js',1,'2026-05-05 05:08:12','2026-05-05 05:08:12'),(46,'PHP',1,'2026-05-05 05:08:12','2026-05-05 05:08:12'),(47,'Laravel',1,'2026-05-05 05:08:12','2026-05-05 05:08:12'),(48,'Symfony',1,'2026-05-05 05:08:12','2026-05-05 05:08:12'),(49,'WordPress',1,'2026-05-05 05:08:12','2026-05-05 05:08:12'),(50,'API Development',1,'2026-05-05 05:08:12','2026-05-05 05:08:12'),(51,'RESTful APIs',1,'2026-05-05 05:08:12','2026-05-05 05:08:12'),(52,'GraphQL',1,'2026-05-05 05:08:13','2026-05-05 05:08:13'),(53,'Full Stack Development',1,'2026-05-05 05:08:13','2026-05-05 05:08:13'),(54,'UI Design',2,'2026-05-05 05:08:13','2026-05-05 05:08:13'),(55,'UX Research',2,'2026-05-05 05:08:13','2026-05-05 05:08:13'),(56,'Wireframing',2,'2026-05-05 05:08:13','2026-05-05 05:08:13'),(57,'Prototyping',2,'2026-05-05 05:08:13','2026-05-05 05:08:13'),(58,'Figma',2,'2026-05-05 05:08:13','2026-05-05 05:08:13'),(59,'Adobe XD',2,'2026-05-05 05:08:13','2026-05-05 05:08:13'),(60,'Photoshop',2,'2026-05-05 05:08:13','2026-05-05 05:08:13'),(61,'Illustrator',2,'2026-05-05 05:08:13','2026-05-05 05:08:13'),(62,'Design Systems',2,'2026-05-05 05:08:13','2026-05-05 05:08:13'),(63,'User Flow Design',2,'2026-05-05 05:08:13','2026-05-05 05:08:13'),(64,'Flutter',3,'2026-05-05 05:08:13','2026-05-05 05:08:13'),(65,'React Native',3,'2026-05-05 05:08:13','2026-05-05 05:08:13'),(66,'Android (Java/Kotlin)',3,'2026-05-05 05:08:13','2026-05-05 05:08:13'),(67,'iOS (Swift)',3,'2026-05-05 05:08:13','2026-05-05 05:08:13'),(68,'Mobile UI Design',3,'2026-05-05 05:08:13','2026-05-05 05:08:13'),(69,'MySQL',4,'2026-05-05 05:08:13','2026-05-05 05:08:13'),(70,'PostgreSQL',4,'2026-05-05 05:08:13','2026-05-05 05:08:13'),(71,'MongoDB',4,'2026-05-05 05:08:13','2026-05-05 05:08:13'),(72,'Firebase',4,'2026-05-05 05:08:13','2026-05-05 05:08:13'),(73,'Database Design',4,'2026-05-05 05:08:13','2026-05-05 05:08:13'),(74,'SQL Queries',4,'2026-05-05 05:08:13','2026-05-05 05:08:13'),(75,'Authentication Systems',4,'2026-05-05 05:08:13','2026-05-05 05:08:13'),(76,'CRUD Operations',4,'2026-05-05 05:08:13','2026-05-05 05:08:13');
/*!40000 ALTER TABLE `skills` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name_user` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `typeUser` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `verified` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `specialization` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `jobTitle` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `bio` text COLLATE utf8mb4_unicode_ci,
  `skills` text COLLATE utf8mb4_unicode_ci,
  `profile` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `remember_token` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `country` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `gender` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `birthday` date DEFAULT NULL,
  `phone_number` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `hide_profile_picture` tinyint(1) NOT NULL DEFAULT '0',
  `hide_profile` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'simo_','mohamed','baoubbou','mohamedbaoubbou@gmail.com','admin','1',NULL,NULL,NULL,NULL,NULL,NULL,'$2y$12$9UftkIAK5WMkICzTAkZuReSQdjk6tCNvkjDScrGgrYDChvRc7qX4y',NULL,'2026-05-05 05:09:00','2026-05-05 05:09:00',NULL,NULL,NULL,NULL,0,0),(2,'simoazbi50_','simo','baoubbou','simoazbi50@gmail.com','client','PENDING','Data Science','erdsf','sdzsdsd','[\"Customer Service\",\"Programming Development\",\"History\"]',NULL,NULL,'$2y$12$gLXY2o1/12FBKqDOwjOcqeS92zmvPrcXi/Xbt4uYdaDg1AEo4cjnO',NULL,'2026-05-05 05:23:02','2026-05-05 05:23:25',NULL,NULL,NULL,NULL,0,0),(3,'abde_1','abelilah','kradi','abdelilah@gmail.com','freelancer','PENDING','UI/UX Design','poerkdsp','rskhfiyyhrfhjkednudismo nahifkanbgit sdunchsdhcourokchci iuhawnwiemodunei jhshabkchfsccxbjhchdohdwoccsduewyicrny nersgydhbsxsimioismo nusdjsnhmskamouniajahshemh','[\"Angular.js\",\"History\",\"Programming Development\"]',NULL,NULL,'$2y$12$MBDJyJbno9WOvu1a9IWcV.ZrEsnn3xoffwYEKsGZoUZjs7BYZ3Hoe',NULL,'2026-05-05 07:25:06','2026-05-05 07:25:32',NULL,NULL,NULL,NULL,0,0),(4,'Simo_','simo','baoubbou','baoubbousimo@gmail.com','freelancer','YES','Web Development','Cybersecurity','askygiywgiyci hsuweiuwudysxhuxn','[\"Customer Service\",\"Programming Development\"]',NULL,NULL,'$2y$12$9Q.ecm7h9CcpVyxsaPQw4.G5oNG7xUnXwVexwm35IJOq5dZFhiYJq',NULL,'2026-05-07 07:11:04','2026-05-07 07:24:04',NULL,NULL,NULL,NULL,0,0),(5,'Khalid_','khalid','benbaaddi','khalid@gmail.com','freelancer','NO','Digital Marketing','full stack devloppement','I’m a passionate and experienced developer working as an independent freelancer. I specialize in building modern, scalable, and user-focused web applications, from concept to production. I help clients turn ideas into real, high-quality digital products with clean code, smart architecture, and strong attention to detail.','[\"HTML\",\"CSS\",\"JavaScript\",\"RESTful APIs\",\"React.js\",\"PHP\",\"Node.js\",\"Vue.js\",\"Symfony\",\"Full Stack Development\"]',NULL,NULL,'$2y$12$mhW9QnqiiFJOUTaBgLixgOrF0rZXZ3OTdQcNS.zmrUpw9.aZNX7RO',NULL,'2026-05-07 07:29:31','2026-11-23 13:57:07',NULL,NULL,NULL,NULL,1,1),(6,'abde_','mohamed','baoubbou','baosimo6@gmail.com','freelancer','YES','Web Development','kwdhsc','ouaedhciynceakwj','[\"CSS\",\"JavaScript\",\"UX Research\"]','http://127.0.0.1:8000/storage/profiles/1795004152_6afd96f8aa39d.jpeg',NULL,'$2y$12$3chstBVWcQAI0M/tZnnFa.lrE78IF9N.1CBmTg85prcRdRviVcW7a',NULL,'2026-05-07 10:57:55','2026-11-18 12:15:52','morocco','Male','2026-05-15','0719525756',0,0),(7,'lsdns_','MA-SPOTIFY','dscxz','fweliudhk@Gmail.com','freelancer','NO',NULL,NULL,NULL,NULL,NULL,NULL,'$2y$12$D3K31RsUrpswrD1HRt5a9uX0zoK9UULGIbgGAC3oI6m3c54qKsmg6',NULL,'2026-05-09 11:09:54','2026-05-09 11:17:46',NULL,NULL,NULL,NULL,0,0),(8,'simoo_','simo','baoubbou','mohamedbaoubbou2@gmail.com','admin','PENDING','Mobile Development','freelancer','my name is mohamed and messi better than ronaldo','[\"HTML\",\"CSS\"]',NULL,NULL,'$2y$12$GvojvGFE4OfiNNJs1W2Mn.P6cPZTTtwHZyLYcg3SGRr5wdMsc7JvO',NULL,'2026-05-12 08:42:42','2026-05-12 08:43:18',NULL,NULL,NULL,NULL,0,0);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `wallets`
--

DROP TABLE IF EXISTS `wallets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `wallets` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `total_balance` decimal(15,2) NOT NULL DEFAULT '0.00',
  `available_balance` decimal(15,2) NOT NULL DEFAULT '0.00',
  `pending_balance` decimal(15,2) NOT NULL DEFAULT '0.00',
  `withdrawable_balance` decimal(15,2) NOT NULL DEFAULT '0.00',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `wallets_user_id_foreign` (`user_id`),
  CONSTRAINT `wallets_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `wallets`
--

LOCK TABLES `wallets` WRITE;
/*!40000 ALTER TABLE `wallets` DISABLE KEYS */;
INSERT INTO `wallets` VALUES (1,7,0.00,0.00,0.00,0.00,'2026-05-10 04:55:27','2026-05-10 04:55:27'),(2,5,0.00,0.00,0.00,0.00,'2026-05-10 04:56:28','2026-05-10 04:56:28'),(3,8,0.00,0.00,0.00,0.00,'2026-05-12 08:43:21','2026-05-12 08:43:21'),(4,2,0.00,0.00,0.00,0.00,'2026-10-07 12:25:40','2026-10-07 12:25:40'),(5,6,0.00,0.00,0.00,0.00,'2026-10-07 12:29:30','2026-10-07 12:29:30'),(6,4,0.00,0.00,0.00,0.00,'2026-11-18 12:26:10','2026-11-18 12:26:10');
/*!40000 ALTER TABLE `wallets` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-24  9:32:57
