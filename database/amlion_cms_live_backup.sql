-- MySQL dump 10.13  Distrib 8.0.42, for Win64 (x86_64)
--
-- Host: localhost    Database: amlion_cms
-- ------------------------------------------------------
-- Server version	8.0.42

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
-- Table structure for table `audit_logs`
--

DROP TABLE IF EXISTS `audit_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `user_email` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_name` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_role` varchar(32) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `action` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `resource` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `entity_id` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `summary` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ip_address` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `before` json DEFAULT NULL,
  `after` json DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `audit_logs_created_at_idx` (`created_at`),
  KEY `audit_logs_resource_created_at_idx` (`resource`,`created_at`),
  KEY `audit_logs_user_email_created_at_idx` (`user_email`,`created_at`),
  KEY `audit_logs_action_created_at_idx` (`action`,`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `certifications`
--

DROP TABLE IF EXISTS `certifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `certifications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `plain_text` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `note` text COLLATE utf8mb4_unicode_ci,
  `logo_url` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `width` int NOT NULL DEFAULT '353',
  `height` int NOT NULL DEFAULT '352',
  `is_featured` tinyint(1) NOT NULL DEFAULT '0',
  `sort_order` int NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  KEY `certifications_is_active_sort_order_idx` (`is_active`,`sort_order`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `cms_sessions`
--

DROP TABLE IF EXISTS `cms_sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cms_sessions` (
  `id` varchar(128) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` int NOT NULL,
  `ip_address` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `expires_at` datetime(3) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `cms_sessions_user_id_idx` (`user_id`),
  KEY `cms_sessions_expires_at_idx` (`expires_at`),
  CONSTRAINT `cms_sessions_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `cms_users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `cms_users`
--

DROP TABLE IF EXISTS `cms_users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cms_users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'admin',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `last_login_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  `permissions` json DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `cms_users_email_key` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `contact_inquiries`
--

DROP TABLE IF EXISTS `contact_inquiries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `contact_inquiries` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `topic` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `message` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `contact_info` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'new',
  `admin_note` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `contact_inquiries_status_created_at_idx` (`status`,`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `export_countries`
--

DROP TABLE IF EXISTS `export_countries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `export_countries` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `iso_code` varchar(8) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lat` double NOT NULL,
  `lon` double NOT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `export_countries_iso_code_key` (`iso_code`),
  KEY `export_countries_is_active_sort_order_idx` (`is_active`,`sort_order`)
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `faqs`
--

DROP TABLE IF EXISTS `faqs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `faqs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `question` varchar(300) COLLATE utf8mb4_unicode_ci NOT NULL,
  `answer` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  KEY `faqs_is_active_sort_order_idx` (`is_active`,`sort_order`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `genuine_checks`
--

DROP TABLE IF EXISTS `genuine_checks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `genuine_checks` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `text` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `spot_x` double DEFAULT NULL,
  `spot_y` double DEFAULT NULL,
  `spot_zoom` int DEFAULT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  KEY `genuine_checks_is_active_sort_order_idx` (`is_active`,`sort_order`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `hero_slides`
--

DROP TABLE IF EXISTS `hero_slides`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hero_slides` (
  `id` int NOT NULL AUTO_INCREMENT,
  `image_url` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `alt` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `bg_color` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '#0B4A1C',
  `is_main_copy` tinyint(1) NOT NULL DEFAULT '0',
  `headline` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `subheadline` text COLLATE utf8mb4_unicode_ci,
  `cta_label` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cta_href` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `mobile_brand` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `mobile_title` varchar(160) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `mobile_line` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `hero_slides_is_active_sort_order_idx` (`is_active`,`sort_order`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `job_applications`
--

DROP TABLE IF EXISTS `job_applications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `job_applications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `job_id` int DEFAULT NULL,
  `role_title` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `full_name` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `cv_stored_path` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `cv_filename` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `cv_mime_type` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `cv_size_bytes` int NOT NULL,
  `note` text COLLATE utf8mb4_unicode_ci,
  `status` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'new',
  `admin_note` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `job_applications_job_id_idx` (`job_id`),
  KEY `job_applications_status_created_at_idx` (`status`,`created_at`),
  CONSTRAINT `job_applications_job_id_fkey` FOREIGN KEY (`job_id`) REFERENCES `jobs` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `jobs`
--

DROP TABLE IF EXISTS `jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `jobs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `slug` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `department` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `location` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `employment_type` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Full-time',
  `work_mode` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'On site',
  `experience` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `salary` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `education` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `posted_label` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `deadline` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `summary` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `about` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `responsibilities` json NOT NULL,
  `requirements` json NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `sort_order` int NOT NULL DEFAULT '0',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `jobs_slug_key` (`slug`),
  KEY `jobs_is_active_sort_order_idx` (`is_active`,`sort_order`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `media_assets`
--

DROP TABLE IF EXISTS `media_assets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `media_assets` (
  `id` int NOT NULL AUTO_INCREMENT,
  `url` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `filename` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `alt` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `mime_type` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `size_bytes` int NOT NULL,
  `width` int DEFAULT NULL,
  `height` int DEFAULT NULL,
  `focal_pos` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '50% 50%',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `media_assets_url_key` (`url`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `news_posts`
--

DROP TABLE IF EXISTS `news_posts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `news_posts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `slug` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `kind` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'News',
  `when_label` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `summary` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `cover_image` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `cover_alt` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `cover_pos` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '50% 50%',
  `author` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tags` json DEFAULT NULL,
  `body_blocks` json DEFAULT NULL,
  `is_linked` tinyint(1) NOT NULL DEFAULT '1',
  `status` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'published',
  `published_at` datetime(3) DEFAULT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `news_posts_slug_key` (`slug`),
  KEY `news_posts_status_sort_order_idx` (`status`,`sort_order`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `page_sections`
--

DROP TABLE IF EXISTS `page_sections`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `page_sections` (
  `id` int NOT NULL AUTO_INCREMENT,
  `page_slug` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `section_key` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` json NOT NULL,
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `page_sections_page_slug_section_key_key` (`page_slug`,`section_key`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `product_categories`
--

DROP TABLE IF EXISTS `product_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_categories` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `product_categories_name_key` (`name`),
  UNIQUE KEY `product_categories_slug_key` (`slug`),
  KEY `product_categories_is_active_sort_order_idx` (`is_active`,`sort_order`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `id` int NOT NULL AUTO_INCREMENT,
  `slug` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `category_id` int NOT NULL,
  `brand` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `variant` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `size` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `image_url` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `details` json NOT NULL,
  `is_featured` tinyint(1) NOT NULL DEFAULT '0',
  `sort_order` int NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `products_slug_key` (`slug`),
  KEY `products_category_id_idx` (`category_id`),
  KEY `products_is_active_sort_order_idx` (`is_active`,`sort_order`),
  KEY `products_is_featured_sort_order_idx` (`is_featured`,`sort_order`),
  CONSTRAINT `products_category_id_fkey` FOREIGN KEY (`category_id`) REFERENCES `product_categories` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `seo_pages`
--

DROP TABLE IF EXISTS `seo_pages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seo_pages` (
  `id` int NOT NULL AUTO_INCREMENT,
  `route_path` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `page_name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `keywords` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `og_title` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `og_description` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `og_image` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `canonical_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `robots` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'index, follow',
  `json_ld` json DEFAULT NULL,
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `seo_pages_route_path_key` (`route_path`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `site_settings`
--

DROP TABLE IF EXISTS `site_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `site_settings` (
  `key` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` json NOT NULL,
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `team_members`
--

DROP TABLE IF EXISTS `team_members`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `team_members` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `photo_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `team_members_is_active_sort_order_idx` (`is_active`,`sort_order`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping routines for database 'amlion_cms'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-31  0:02:55

-- MySQL dump 10.13  Distrib 8.0.42, for Win64 (x86_64)
--
-- Host: localhost    Database: amlion_cms
-- ------------------------------------------------------
-- Server version	8.0.42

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
-- Dumping data for table `audit_logs`
--

LOCK TABLES `audit_logs` WRITE;
/*!40000 ALTER TABLE `audit_logs` DISABLE KEYS */;
/*!40000 ALTER TABLE `audit_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `certifications`
--

LOCK TABLES `certifications` WRITE;
/*!40000 ALTER TABLE `certifications` DISABLE KEYS */;
INSERT INTO `certifications` VALUES (1,'JAKIM Halal','Applicable Malaysian Halal certification','In Bangladesh, most families look for the Halal mark before they buy toothpaste or personal care. With AML, that answer is already on the pack.','/certs/halal.png',353,352,1,0,1),(2,'ISO 9001:2015','Quality management systems',NULL,'/certs/iso.png',462,352,0,1,1),(3,'GMP','Good Manufacturing Practices',NULL,'/certs/gmp.png',353,352,0,2,1),(4,'HACCP','Hazard identification and control',NULL,'/certs/haccp.png',233,337,0,3,1),(5,'amfori BSCI','Social compliance monitoring',NULL,'/certs/amfori.png',800,139,0,4,1);
/*!40000 ALTER TABLE `certifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `cms_users`
--

LOCK TABLES `cms_users` WRITE;
/*!40000 ALTER TABLE `cms_users` DISABLE KEYS */;
INSERT INTO `cms_users` VALUES (1,'admin@aml.com.bd','AML Admin','scrypt$1ddc4861f6aab678b50fd02a64117988$3e9d6dd6fba119ab1f17d6658baf27bac0e7882856a68519de844462f0722fea6bb69d5e8f7b662f531d59e008a2015b6d195a97053ede83b5e916472ef73962','admin',1,'2026-12-30 13:10:42.039','2026-12-30 10:44:15.456','2026-12-30 13:10:42.041',NULL);
/*!40000 ALTER TABLE `cms_users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `contact_inquiries`
--

LOCK TABLES `contact_inquiries` WRITE;
/*!40000 ALTER TABLE `contact_inquiries` DISABLE KEYS */;
INSERT INTO `contact_inquiries` VALUES (1,'Brenden Hancock','Something else','Quis sunt consequat','kepi@mailinator.com','new',NULL,'2026-12-30 17:26:55.144','2026-12-30 17:26:55.144');
/*!40000 ALTER TABLE `contact_inquiries` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `export_countries`
--

LOCK TABLES `export_countries` WRITE;
/*!40000 ALTER TABLE `export_countries` DISABLE KEYS */;
INSERT INTO `export_countries` VALUES (1,'Bangladesh','BD',23.7,90.4,0,1),(2,'Australia','AU',-33.9,151.2,1,1),(3,'Austria','AT',48.2,16.4,2,1),(4,'Belgium','BE',50.8,4.4,3,1),(5,'Cambodia','KH',11.6,104.9,4,1),(6,'Canada','CA',43.7,-79.4,5,1),(7,'China','CN',31.2,121.5,6,1),(8,'Denmark','DK',55.7,12.6,7,1),(9,'France','FR',48.9,2.3,8,1),(10,'Georgia','GE',41.7,44.8,9,1),(11,'Hong Kong','HK',22.3,114.2,10,1),(12,'India','IN',19.1,72.9,11,1),(13,'Indonesia','ID',-6.2,106.8,12,1),(14,'Iran','IR',35.7,51.4,13,1),(15,'Kosovo','XK',42.7,21.2,14,1),(16,'Myanmar','MM',16.8,96.2,15,1),(17,'Netherlands','NL',52.4,4.9,16,1),(18,'New Zealand','NZ',-36.8,174.8,17,1),(19,'Nigeria','NG',6.5,3.4,18,1),(20,'Norway','NO',59.9,10.8,19,1),(21,'Oman','OM',23.6,58.4,20,1),(22,'Philippines','PH',14.6,121,21,1),(23,'Singapore','SG',1.35,103.8,22,1),(24,'Sudan','SD',15.6,32.5,23,1),(25,'Taiwan','TW',25,121.5,24,1),(26,'Thailand','TH',13.8,100.5,25,1),(27,'Turkey','TR',41,29,26,1),(28,'UAE','AE',25.2,55.3,27,1),(29,'United Kingdom','GB',51.5,-0.1,28,1),(30,'United States','US',40.7,-74,29,1),(31,'Vietnam','VN',10.8,106.7,30,1),(32,'Zimbabwe','ZW',-17.8,31,31,1);
/*!40000 ALTER TABLE `export_countries` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `faqs`
--

LOCK TABLES `faqs` WRITE;
/*!40000 ALTER TABLE `faqs` DISABLE KEYS */;
INSERT INTO `faqs` VALUES (1,'Is our product Halal?','Yes. Our products carry the Halal mark certified by JAKIM, the Department of Islamic Development Malaysia.',0,1),(2,'Where are our products made?','Our products are manufactured in Malaysia by our strategic manufacturing partner, AmLion Malaysia',1,1),(3,'What are our brands?','Ziya is our oral and skin care brand, offering HALAL toothpaste, oral spray, olive oil and petroleum jelly. SYAWO is our personal care brand, offering body wash and body mist for a fresh, confident day.',2,1),(4,'How do I know the product is genuine?','Check the brand name, the Halal mark, and the maker\'s name and address on the label.',3,1),(5,'Is it safe for children?','We make HALAL products for kids under strict quality regulations, so our little ones get the best care.',4,1);
/*!40000 ALTER TABLE `faqs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `genuine_checks`
--

LOCK TABLES `genuine_checks` WRITE;
/*!40000 ALTER TABLE `genuine_checks` DISABLE KEYS */;
INSERT INTO `genuine_checks` VALUES (1,'The brand name','Every pack and tube carries our brand name in crisp, consistent colour, a mark of quality you can spot at a glance.',37.5,17,1500,0,1),(2,'The Halal mark','Genuine packs carry the official HALAL mark by JAKIM on the front and back.',54,87,1800,1,1),(3,'Made by Amlion Malaysia','Check that the label names Amlion Malaysia as the maker, made for AML Consumer Care Ltd.',NULL,NULL,NULL,2,1),(4,'A clean, sealed pack','Every tube is sealed flat with a clean cap, and every box arrives undamaged and neatly printed.',70.5,37,1500,3,1);
/*!40000 ALTER TABLE `genuine_checks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `hero_slides`
--

LOCK TABLES `hero_slides` WRITE;
/*!40000 ALTER TABLE `hero_slides` DISABLE KEYS */;
INSERT INTO `hero_slides` VALUES (1,'/hero/banner-main-hd.webp','The full ZIYA and SYAWO range, from body mists and body washes to petroleum jelly, olive oil, toothpaste and oral spray, lined up on a green ledge among falling leaves','#0B4A1C',1,'Malaysian Expertise.\nTrusted Care\nfor Bangladesh.','Supported by AmLion Malaysia, our strategic manufacturing partner, AML brings quality, innovation and trusted everyday care to families across Bangladesh.','Explore Products','#products',NULL,NULL,NULL,0,1,'2026-12-30 10:44:15.495','2026-12-30 10:44:15.495'),(2,'/hero/banner-1-hd.webp','ZIYA Whitening+ Advanced toothpaste: a brighter, whiter smile. Halal certified, made in Malaysia','#7C84A8',0,NULL,NULL,NULL,NULL,'ZIYA · Toothpaste','Whitening+ Advanced','For a brighter, whiter smile.',1,1,'2026-12-30 10:44:15.499','2026-12-30 10:44:15.499'),(3,'/hero/banner-2-hd.webp','ZIYA Sensitive+ Care toothpaste: perfect care for sensitive teeth. Halal certified, made in Malaysia','#CBA09C',0,NULL,NULL,NULL,NULL,'ZIYA · Toothpaste','Sensitive+ Care','Gentle care for sensitive teeth.',2,1,'2026-12-30 10:44:15.502','2026-12-30 10:44:15.502'),(4,'/hero/banner-3-hd.webp','ZIYA regular toothpaste for everyday family care, in Enamel Repair, Radiant Fresh and Natural Clean. Halal certified, made in Malaysia','#CDE3E7',0,NULL,NULL,NULL,NULL,'ZIYA · Toothpaste','Everyday family care','Enamel Repair, Radiant Fresh and Natural Clean.',3,1,'2026-12-30 10:44:15.505','2026-12-30 10:44:15.505'),(5,'/hero/banner-4-hd.webp','ZIYA Oral Spray in Cooling Menthol, Honey Fresh and Kids: a fresh feeling for your mouth. Halal certified, made in Malaysia','#DCE0D5',0,NULL,NULL,NULL,NULL,'ZIYA · Oral spray','ZIYA Oral Spray','Cooling Menthol, Honey Fresh and Kids.',4,1,'2026-12-30 10:44:15.508','2026-12-30 10:44:15.508'),(6,'/hero/banner-5-hd.webp','ZIYA Premium Spanish Olive Oil for face, body and hair: softness in every drop. Halal certified, made in Malaysia','#E2D1BC',0,NULL,NULL,NULL,NULL,'ZIYA · Olive oil','Premium Spanish Olive Oil','Softness for face, body and hair.',5,1,'2026-12-30 10:44:15.510','2026-12-30 10:44:15.510'),(7,'/hero/banner-6-hd.webp','SYAWO Body Wash in four Korean-inspired scents: cleanse, nourish, refresh. Halal certified, made in Malaysia','#E8DDD5',0,NULL,NULL,NULL,NULL,'SYAWO · Body wash','SYAWO Body Wash','Cleanse. Nourish. Refresh.',6,1,'2026-12-30 10:44:15.513','2026-12-30 10:44:15.513'),(8,'/hero/banner-7-hd.webp','SYAWO Body Mist in four scents: new vibes, different personality. Halal certified, made in Malaysia','#E3C8B6',0,NULL,NULL,NULL,NULL,'SYAWO · Body mist','SYAWO Body Mist','New vibes, different personality.',7,1,'2026-12-30 10:44:15.516','2026-12-30 10:44:15.516');
/*!40000 ALTER TABLE `hero_slides` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `job_applications`
--

LOCK TABLES `job_applications` WRITE;
/*!40000 ALTER TABLE `job_applications` DISABLE KEYS */;
/*!40000 ALTER TABLE `job_applications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `jobs`
--

LOCK TABLES `jobs` WRITE;
/*!40000 ALTER TABLE `jobs` DISABLE KEYS */;
INSERT INTO `jobs` VALUES (1,'sales-executive','Sales Executive','Sales','All Over Bangladesh','Full-time','Field-based','3+ years','Negotiable','Bachelor\'s Degree','25 Nov 2026','30 December 2026','Grow AML\'s brands in cosmetic shops and super shops and build strong relationships with retailers.','AML is sold in cosmetic shops and super shops, not online. You build the relationships that put ZIYA and SYAWO products on those shelves and keep them there.','[\"Visit cosmetic shops and super shops in your area on a planned route\", \"Introduce new shops to the range and take orders\", \"Keep AML packs well displayed, in stock and in date\", \"Agree and track monthly sales targets\", \"Report stock, prices and competitor activity every week\"]','[\"3+ years in FMCG, cosmetics or personal care sales\", \"A bachelor\'s degree in any discipline\", \"Willing to travel and work in the field\", \"Confident with shop owners, numbers and simple reports\"]',1,0,'2026-12-30 10:44:15.614','2026-12-30 10:44:15.614');
/*!40000 ALTER TABLE `jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `media_assets`
--

LOCK TABLES `media_assets` WRITE;
/*!40000 ALTER TABLE `media_assets` DISABLE KEYS */;
/*!40000 ALTER TABLE `media_assets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `news_posts`
--

LOCK TABLES `news_posts` WRITE;
/*!40000 ALTER TABLE `news_posts` DISABLE KEYS */;
INSERT INTO `news_posts` VALUES (1,'arrival','News','Coming soon','AML products are arriving in shops across Bangladesh','AML Consumer Care introduces ZIYA and SYAWO to Bangladesh, supported by AmLion Malaysia’s established manufacturing and R&D expertise.','/news/arrival.webp','The Ziya and SYAWO range, from toothpaste to body wash, olive oil and body mist, on a mossy stand in a forest','50% 55%','AML Consumer Care Ltd','[\"Ziya\", \"Syawo\", \"Bangladesh\", \"Where to buy\"]','[{\"t\": \"p\", \"text\": \"Ziya & Syawo is the Oral Care and Personal Care brands made by Amlion Group arriving in All kind of General and Cosmetics Stores, Chemist Outlets, Super Stores, Ecommerce and wholesale across Bangladesh with AML Consumer Care Ltd.\"}, {\"t\": \"h2\", \"text\": \"Where to find AML\"}, {\"t\": \"p\", \"text\": \"AML is selling in General and Cosmetics Stores, Chemist Outlets,Ecommerce and Super Stores. As stock reaches shelves, look for Ziya and Syawo packs at the shop you already use.\"}, {\"t\": \"img\", \"alt\": \"Syawo body wash, shower cream and perfume, and Ziya petroleum jelly, beside a green Halal mark\", \"src\": \"/news/halal.webp\", \"caption\": \"Ziya and Syawo packs, shown beside the Halal mark.\"}, {\"t\": \"h2\", \"text\": \"What you will find\"}, {\"t\": \"p\", \"text\": \"The range covers everyday oral care, personal care, fragrance and skin care for the whole family.\"}, {\"t\": \"ul\", \"items\": [\"Ziya toothpaste, including Advanced Whitening, Sensitive Instant Relief, Radiant Fresh, Enamel Repair and Natural Clean\", \"Ziya oral sprays, including a children\'s flavour\", \"Ziya olive oil and petroleum jelly\", \"Syawo Body Wash\", \"Syawo Body Mist\"]}, {\"t\": \"h2\", \"text\": \"Made in Malaysia\"}, {\"t\": \"p\", \"text\": \"Products are selling in Bangladesh are made by Amlion Group in Malaysia,which has made Oral and Personal care products for more than 32 years. Amlion Group products are used in more than 30 countries,and Bangladesh is our newest market.\"}, {\"t\": \"callout\", \"link\": {\"href\": \"/#genuine\", \"label\": \"See how to spot a genuine pack\"}, \"text\": \"Look for the brand name, the Halal mark, and the maker\'s name and address on the label: AML Consumer Care Ltd, Dhaka, Bangladesh.\", \"title\": \"Check your pack\"}, {\"t\": \"cta\", \"text\": \"See what is in each pack before you shop, or send us a question.\", \"title\": \"Want to know more?\", \"actions\": [{\"href\": \"/products\", \"label\": \"Browse products\", \"primary\": true}, {\"href\": \"/contact\", \"label\": \"Ask a question\"}]}]',0,'published','2026-12-30 10:44:15.595',0,'2026-12-30 10:44:15.598','2026-12-30 10:44:15.598'),(2,'event','Event','Dates to be announced','Meet the AML team at upcoming events','We will share dates and places here as soon as they are confirmed.','/news/event-team.webp','The AML Consumer Care Ltd team standing together under the AML logo','50% 45%','AML Consumer Care Ltd','[]','[]',0,'published','2026-12-30 10:44:15.602',1,'2026-12-30 10:44:15.604','2026-12-30 10:44:15.604'),(3,'halal','News','Coming soon','Why the Halal mark matters when you choose personal care','A short guide to what JAKIM Halal certification means for your family.','/news/halal.webp','A gold Halal certified seal on a dark green background','50% 50%','AML Consumer Care Ltd','[]','[]',0,'published','2026-12-30 10:44:15.606',2,'2026-12-30 10:44:15.607','2026-12-30 10:44:15.607'),(4,'warehouse','News','3rd December 2026','AML Consumer Care Ltd. Inaugurates New Warehouse in Gazipur','AML Consumer Care Ltd. celebrated the inauguration of its new warehouse in Gazipur on 3rd December 2026.','/news/warehouse-inauguration.jpg','The AML Consumer Care Ltd warehouse in Gazipur with green and white balloons, and a ribbon cutting at the inauguration','50% 50%','AML Consumer Care Ltd','[]','[]',0,'published','2026-12-30 10:44:15.609',3,'2026-12-30 10:44:15.610','2026-12-30 10:44:15.610');
/*!40000 ALTER TABLE `news_posts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `page_sections`
--

LOCK TABLES `page_sections` WRITE;
/*!40000 ALTER TABLE `page_sections` DISABLE KEYS */;
INSERT INTO `page_sections` VALUES (1,'home','story','{\"rdItems\": [\"Quality formulas made for everyday use\", \"Checked against international standards\", \"Always researching better products\"], \"rdTitle\": \"Advanced R&D\", \"ledeRest\": \" is a Bangladesh-based consumer care company offering quality oral and personal care products. Supported by AmLion Malaysia, our strategic manufacturing partner, we leverage over 32 years of manufacturing experience, R&D capabilities and internationally recognised quality standards.\", \"madeText\": \"Products are made by AMLION Group,Malaysia for AML Consumer Care Ltd. Bangladesh.\", \"madeTitle\": \"Made in Malaysia\", \"yearsStat\": 32, \"ledeStrong\": \"AML Consumer Care Ltd.\", \"yearsLabel\": \"Years of AMLION Group experience in manufacturing Oral & Personal Care Products.\", \"headingSoft\": \"better life.\", \"factoryBadge\": \"AMLION Group, Malaysia\", \"factoryImage\": \"/about/factory.webp\", \"countriesStat\": 30, \"headingPrefix\": \"Trusted care,\", \"countriesLabel\": \"Countries across 5 continents use products made by AMLION.\"}','2026-12-30 10:44:15.785'),(2,'home','plant','{\"body\": \"Every tube and bottle is made by AMLION in Malaysia, with modern equipment and strict quality rules, so what reaches you is the same every time.\", \"stats\": [\"Made in Malaysia\", \"HALAL\", \"ISO Certified\"], \"photos\": [{\"alt\": \"A technician in a hairnet, mask and gloves inspecting a toothpaste tube beside the filling line\", \"src\": \"/factory/qc.webp\", \"caption\": \"Quality check\"}, {\"alt\": \"Cherry blossom body wash bottles moving along a stainless steel conveyor, checked by a technician\", \"src\": \"/factory/filling-line.webp\", \"caption\": \"Filling line\"}, {\"alt\": \"A worker sealing branded cartons in the packing area of the warehouse\", \"src\": \"/factory/packing.webp\", \"caption\": \"Packing\"}], \"proofBadges\": [\"Halal · JAKIM\", \"ISO 9001:2015\"], \"headingAccent\": \"AmLion Malaysia.\", \"headingPrefix\": \"Manufacturing facilities of \"}','2026-12-30 10:44:15.791'),(3,'home','benefits','{\"items\": [{\"ink\": \"#0B4A35\", \"text\": \"Certified by JAKIM, Malaysia, so you can buy with confidence.\", \"color\": \"#E9F8F1\", \"title\": \"Halal, made to standard\"}, {\"ink\": \"#0A2240\", \"text\": \"Strict quality control, backed by ISO certification, means better care for your family.\", \"color\": \"#DDEEFF\", \"title\": \"Best quality, for better care\"}, {\"ink\": \"#4A3300\", \"text\": \"Backed by AMLION Group, which has made oral and personal care products for more than 32 years.\", \"color\": \"#FFF1D6\", \"title\": \"32+ years of expertise\"}, {\"ink\": \"#2A2346\", \"text\": \"Used across five continents, now arriving in Bangladesh.\", \"color\": \"#EDE7FF\", \"title\": \"Trusted in 30+ countries\"}]}','2026-12-30 10:44:15.795'),(4,'about','hero','{\"lede\": \"Supported by AMLION Group Malaysia, AML Consumer Care Ltd. brings over 32 years of global oral and personal care expertise to Bangladesh, with HALAL-certified quality you can trust.\", \"photoA\": \"/factory/packing.webp\", \"photoB\": \"/factory/filling-line.webp\", \"headingAccent\": \"Grown With Care.\", \"headingPrefix\": \"Built on Smiles. \"}','2026-12-30 10:44:15.798'),(5,'about','overview','{\"facts\": [{\"label\": \"years of AMLION Group experience in oral and personal care\", \"value\": \"32+\"}, {\"label\": \"countries across 5 continents use AMLION Group products\", \"value\": \"30+\"}, {\"label\": \"where products selling in Bangladesh are made\", \"value\": \"Malaysia\"}, {\"label\": \"certified by JAKIM, with ISO 9001:2015 and GMP in the group\", \"value\": \"Halal\"}], \"paragraphs\": [\"AML Consumer Care is dedicated to bringing quality, innovative and accessible oral and personal care products to Bangladesh.\", \"Our strategic manufacturing partner, AmLion Malaysia, supports us with over 32 years of expertise, established R&D capabilities and internationally recognised manufacturing standards.\"]}','2026-12-30 10:44:15.801'),(6,'about','mission_vision','{\"vision\": \"To become one of Bangladesh\'s most trusted and preferred names in oral and personal care, making quality hygiene products accessible to every household while contributing to a healthier, happier and more confident society.\", \"mission\": \"To enrich everyday lives by providing high-quality, innovative and affordable oral and personal care products that promote better hygiene, healthier lifestyles and greater confidence for everyone.\"}','2026-12-30 10:44:15.804'),(7,'about','belief','{\"line\": \"Trusted Care, Better Life\", \"text\": \"Care starts with trust. When a family can rely on what is in the pack, small daily routines like brushing and washing become a little better, and so does life.\", \"points\": [{\"text\": \"Halal certified, made to quality standards and checked every batch.\", \"title\": \"Trusted\"}, {\"text\": \"Products for the whole family, from toothpaste to body wash and skin care.\", \"title\": \"Care\"}, {\"text\": \"Everyday essentials that make daily routines simple and dependable.\", \"title\": \"Better life\"}]}','2026-12-30 10:44:15.808'),(8,'career','hero','{\"lede\": \"Join AML Consumer Care and be part of our journey in bringing trusted consumer brands to households across Bangladesh.\", \"photoA\": \"/factory/qc.webp\", \"photoB\": \"/factory/packing.webp\", \"headingAccent\": \"Starts Here.\", \"headingPrefix\": \"Your Next Chapter \"}','2026-12-30 10:44:15.811'),(9,'career','perks','{\"items\": [{\"text\": \"Highlights the opportunity to build a startup together.\", \"tone\": \"#DDEEFF\", \"title\": \"Be Part of Something New\"}, {\"text\": \"Connects AML with AmLion Group\'s heritage.\", \"tone\": \"#E6F6EE\", \"title\": \"Learn from Global Experience\"}, {\"text\": \"Communicates the purpose of an FMCG Business.\", \"tone\": \"#FFF0D6\", \"title\": \"Make an Everyday Difference\"}, {\"text\": \"Attracts candidates interested in future opportunities.\", \"tone\": \"#ECE6FF\", \"title\": \"Grow with Our Expanding Team\"}]}','2026-12-30 10:44:15.816'),(10,'career','steps','{\"items\": [{\"does\": \"You choose a role and send your CV and contact details.\", \"title\": \"Apply online\", \"expect\": \"No account needed. It takes about five minutes.\"}, {\"does\": \"The recruitment team checks your application against the role.\", \"title\": \"Application review\", \"expect\": \"We contact you if you are shortlisted.\"}, {\"does\": \"Shortlisted candidates speak with the team, and some roles include a short task.\", \"title\": \"Interview or assessment\", \"expect\": \"We tell you the format before you come.\"}, {\"does\": \"Successful candidates receive an offer and joining details.\", \"title\": \"Offer and onboarding\", \"expect\": \"Your manager and HR guide your first days.\"}], \"benefitItems\": [\"Salary and bonus\", \"Leave\", \"Medical or insurance cover\", \"Training and development\"], \"applyRequirements\": [\"Full name\", \"Phone or WhatsApp number\", \"Email address\", \"Your CV as a PDF or Word file, up to 5 MB\"]}','2026-12-30 10:44:15.820');
/*!40000 ALTER TABLE `page_sections` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `product_categories`
--

LOCK TABLES `product_categories` WRITE;
/*!40000 ALTER TABLE `product_categories` DISABLE KEYS */;
INSERT INTO `product_categories` VALUES (1,'Oral Care','oral-care',0,1),(2,'Personal Care','personal-care',1,1),(3,'Fragrance','fragrance',2,1);
/*!40000 ALTER TABLE `product_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES (1,'ziya-advanced-whitening-toothpaste','Ziya Advanced Whitening Toothpaste',1,'Ziya','Medicated Toothpaste','50gm/140gm','/products/ziya-advanced-whitening-toothpaste.webp','[\"Made with a Malaysian formula using 100% halal ingredients, and medicated for oral care\", \"Microplastic-free and lab tested\", \"Advanced whitening formula removes tea and coffee stains and yellowing, leaving teeth bright white\", \"Strengthens tooth enamel and protects against decay\", \"Protects teeth from plaque and cavities\", \"Eliminates bad breath for long-lasting fresh breath\", \"Regular use twice a day keeps teeth and gums healthy\", \"Safe for the whole family\"]',1,0,1,'2026-12-30 10:44:15.529','2026-12-30 10:44:15.529'),(2,'ziya-sensitive-care-toothpaste','Ziya Sensitive Care Toothpaste',1,'Ziya','Medicated Toothpaste','50gm/140gm','/products/ziya-sensitive-care-toothpaste.webp','[\"Made with a Malaysian formula using 100% halal ingredients, and medicated for oral care\", \"Microplastic-free and lab tested\", \"Quickly relieves sharp tooth sensitivity (tingling) and brings comfort\", \"Rebuilds weakened enamel and protects against acid erosion\", \"Protects teeth from infection and sensitivity\", \"Protects teeth from plaque and cavities\", \"Eliminates bad breath for long-lasting fresh breath\", \"Regular use twice a day keeps teeth and gums healthy\", \"Safe for the whole family\"]',1,1,1,'2026-12-30 10:44:15.533','2026-12-30 10:44:15.533'),(3,'ziya-radiant-fresh-toothpaste-miswak','Ziya Radiant Fresh Toothpaste',1,'Ziya','Miswak+Mint Toothpaste','75gm/140gm','/products/ziya-radiant-fresh-toothpaste-miswak.webp','[\"Made with 100% halal ingredients\", \"Malaysian formula\", \"Microplastic-free and lab tested\", \"Natural miswak extract keeps teeth and mouth clean\", \"Makes teeth strong and sturdy\", \"Rebuilds tooth enamel\", \"Protects against acid erosion\", \"Protects against plaque and cavities\", \"Regular use keeps teeth and gums safe\", \"Safe for the whole family\"]',0,2,1,'2026-12-30 10:44:15.537','2026-12-30 10:44:15.537'),(4,'ziya-enamel-repair-toothpaste','Ziya Enamel Repair Toothpaste',1,'Ziya','Calcium+Nano-HAp Toothpaste','75gm/140gm','/products/ziya-enamel-repair-toothpaste.webp','[\"Made with 100% halal ingredients\", \"Malaysian formula\", \"Microplastic-free and lab tested\", \"Cleans teeth deeply\", \"Rebuilds and strengthens weakened enamel\", \"Protects against acid erosion\", \"Protects against plaque and cavities\", \"Mint flavor gives a fresh breath\", \"Regular use keeps teeth and gums protected\", \"Safe for the whole family\"]',1,3,1,'2026-12-30 10:44:15.540','2026-12-30 10:44:15.540'),(5,'ziya-natural-clean-toothpaste','Ziya Natural Clean Toothpaste',1,'Ziya','Salt+Mint Toothpaste','75gm/140gm','/products/ziya-natural-clean-toothpaste.webp','[\"Made with 100% halal ingredients\", \"Malaysian formula\", \"Microplastic-free and lab tested\", \"Sea salt deeply cleans teeth\", \"Sea salt helps prevent enamel erosion\", \"Protects against plaque and cavities\", \"Protects against acid erosion\", \"Ensures long-lasting freshness\", \"Regular use keeps teeth and gums protected\", \"Safe for the whole family\"]',0,4,1,'2026-12-30 10:44:15.543','2026-12-30 10:44:15.543'),(6,'ziya-cooling-menthol-oral-spray','Ziya Cooling Menthol Oral Spray',1,'Ziya','Cooling Menthol Oral Spray','15ml','/products/ziya-cooling-menthol-oral-spray.webp','[\"Made with 100% halal ingredients\", \"Malaysian formula\", \"This is an OTC natural oral spray with no side effects\", \"Works quickly to relieve throat infection and cough\", \"Helps fight harmful bacteria\", \"Instantly removes bad breath, leaving your mouth with a fresh and lively breath\", \"Mint flavor gives instant freshness\", \"Helps keep your mouth moist\", \"Easy to carry and ready to use anytime\"]',1,5,1,'2026-12-30 10:44:15.546','2026-12-30 10:44:15.546'),(7,'ziya-honey-fresh-oral-spray','Ziya Honey Fresh Oral Spray',1,'Ziya','Honey Fresh Oral Spray','15ml','/products/ziya-honey-fresh-oral-spray.webp','[\"Made with 100% halal ingredients\", \"Malaysian formula\", \"This is an OTC natural oral spray with no side effects\", \"Works quickly to relieve throat infection and cough\", \"Helps fight harmful bacteria\", \"Instantly removes bad breath, leaving your mouth with a fresh and lively breath\", \"Honey flavor gives a sweet feeling\", \"Helps keep your mouth moist\", \"Easy to carry and ready to use anytime\"]',0,6,1,'2026-12-30 10:44:15.550','2026-12-30 10:44:15.550'),(8,'ziya-kids-oral-spray','Ziya Kids Oral Spray',1,'Ziya','Kids Oral Spray','15ml','/products/ziya-kids-oral-spray.webp','[\"Made with 100% halal ingredients\", \"Malaysian formula\", \"Special formula for children\", \"Works quickly to relieve throat infection and cough\", \"Works against odor-causing bacteria\", \"Keeps the respiratory tract healthy with natural protection\", \"Made with New Zealand Manuka flower honey\", \"Gives a lively, comfortable feeling in the mouth\", \"Sweet and fresh flavor that kids enjoy\", \"Suitable for children above 1 year of age\"]',0,7,1,'2026-12-30 10:44:15.554','2026-12-30 10:44:15.554'),(9,'ziya-original-petroleum-jelly','Ziya Original Petroleum Jelly',2,'Ziya','Original Petroleum Jelly','50ml','/products/ziya-original-petroleum-jelly.webp','[\"Made with a Malaysian formula using 100% halal ingredients\", \"Ensures deep moisturization of the skin\", \"Maintains the skin\'s natural protective layer\", \"Nourishes dry and rough skin from deep within\", \"Makes skin soft and smooth\", \"Gives the skin protection and a comfortable feeling\", \"Suitable for lips, hands, cracked heels, and dry skin\", \"Helps retain skin moisture\", \"Dermatologically tested\"]',1,8,1,'2026-12-30 10:44:15.557','2026-12-30 10:44:15.557'),(10,'ziya-lemon-fresh-petroleum-jelly','Ziya Lemon Fresh Petroleum Jelly',2,'Ziya','Lemon Fresh Petroleum Jelly','50ml','/products/ziya-lemon-fresh-petroleum-jelly.webp','[\"Made with a Malaysian formula using 100% halal ingredients\", \"Ensures deep moisturization of the skin\", \"Maintains the skin\'s natural protective layer\", \"Nourishes dry and rough skin from deep within\", \"Makes skin soft and smooth\", \"Gives the skin protection and a comfortable feeling\", \"Suitable for lips, hands, cracked heels, and dry skin\", \"Helps retain skin moisture\", \"Dermatologically tested\"]',0,9,1,'2026-12-30 10:44:15.561','2026-12-30 10:44:15.561'),(11,'ziya-cocoa-butter-petroleum-jelly','Ziya Cocoa Butter Petroleum Jelly',2,'Ziya','Cocoa Butter Petroleum Jelly','50ml','/products/ziya-cocoa-butter-petroleum-jelly.webp','[\"Made with a Malaysian formula using 100% halal ingredients\", \"Ensures deep moisturization of the skin\", \"Maintains the skin\'s natural protective layer\", \"Nourishes dry and rough skin from deep within\", \"Makes skin soft and smooth\", \"Gives the skin protection and a comfortable feeling\", \"Suitable for lips, hands, cracked heels, and dry skin\", \"Helps retain skin moisture\", \"Dermatologically tested\"]',0,10,1,'2026-12-30 10:44:15.565','2026-12-30 10:44:15.565'),(12,'ziya-intensive-care-olive-oil','Ziya Intensive Care Olive Oil',2,'Ziya','Intensive Care Olive Oil','100ml/250ml/500ml','/products/ziya-intensive-care-olive-oil.webp','[\"Made with a Malaysian formula using premium Spanish olive oil\", \"100% halal and dermatologically tested\", \"Ensures deep moisturization of the skin\", \"Nourishes rough and dry skin from deep within\", \"Makes skin soft and smooth\", \"Maintains the skin\'s natural glow and softness\", \"Gives skin and hair the protection of Vitamin E\", \"Helps maintain the skin\'s natural protective layer\"]',1,11,1,'2026-12-30 10:44:15.568','2026-12-30 10:44:15.568'),(13,'syawo-body-wash-rich-moisturizing','SYAWO Body Wash - Rich Moisturizing',2,'SYAWO','Rich Moisturizing Body Wash','300ml/1000ml','/products/syawo-body-wash-rich-moisturizing.webp','[\"100% halal and made with a Korean formula\", \"Cleans away the body\'s sweat and odor from throughout the day\", \"Makes skin soft, smooth, and radiantly bright\", \"Keeps skin moisturized for a long time\", \"Keeps you fresh after your bath, with a pleasant fragrance that lifts your mood all day\", \"Lathers well even with a small amount\", \"Dermatologically tested\", \"Skin-type-friendly formulas and fragrances to suit your preference\"]',1,12,1,'2026-12-30 10:44:15.572','2026-12-30 10:44:15.572'),(14,'syawo-body-wash-rich-whitening','SYAWO Body Wash - Rich Whitening',2,'SYAWO','Rich Whitening Body Wash','300ml/1000ml','/products/syawo-body-wash-rich-whitening.webp','[\"100% halal and made with a Korean formula\", \"Cleans away the body\'s sweat and odor from throughout the day\", \"Makes skin soft, smooth, and radiantly bright\", \"Keeps skin moisturized for a long time\", \"Keeps you fresh after your bath, with a pleasant fragrance that lifts your mood all day\", \"Lathers well even with a small amount\", \"Dermatologically tested\", \"Skin-type-friendly formulas and fragrances to suit your preference\"]',0,13,1,'2026-12-30 10:44:15.575','2026-12-30 10:44:15.575'),(15,'syawo-body-wash-rich-soothing','SYAWO Body Wash - Rich Soothing',2,'SYAWO','Rich Soothing Body Wash','300ml/1000ml','/products/syawo-body-wash-rich-soothing.webp','[\"100% halal and made with a Korean formula\", \"Cleans away the body\'s sweat and odor from throughout the day\", \"Makes skin soft, smooth, and radiantly bright\", \"Keeps skin moisturized for a long time\", \"Keeps you fresh after your bath, with a pleasant fragrance that lifts your mood all day\", \"Lathers well even with a small amount\", \"Dermatologically tested\", \"Skin-type-friendly formulas and fragrances to suit your preference\"]',0,14,1,'2026-12-30 10:44:15.578','2026-12-30 10:44:15.578'),(16,'syawo-body-wash-rich-rejuvenating','SYAWO Body Wash - Rich Rejuvenating',2,'SYAWO','Rich Rejuvenating Body Wash','300ml/1000ml','/products/syawo-body-wash-rich-rejuvenating.webp','[\"100% halal and made with a Korean formula\", \"Cleans away the body\'s sweat and odor from throughout the day\", \"Makes skin soft, smooth, and radiantly bright\", \"Keeps skin moisturized for a long time\", \"Keeps you fresh after your bath, with a pleasant fragrance that lifts your mood all day\", \"Lathers well even with a small amount\", \"Dermatologically tested\", \"Skin-type-friendly formulas and fragrances to suit your preference\"]',0,15,1,'2026-12-30 10:44:15.581','2026-12-30 10:44:15.581'),(17,'syawo-body-mist-sensual','SYAWO Body Mist - Sensual',3,'SYAWO','Sensual Body Mist','50ml','/products/syawo-body-mist-sensual.webp','[\"100% halal and made with a Korean formula\", \"No-gas, water-based perfume body mist\", \"Keeps you feeling fresh despite sweat and a busy day\", \"The pleasant fragrance instantly draws people close\", \"A perfume that becomes your identity\", \"A long-lasting, captivating scent makes you even more attractive\"]',1,16,1,'2026-12-30 10:44:15.584','2026-12-30 10:44:15.584'),(18,'syawo-body-mist-sophisticated','SYAWO Body Mist - Sophisticated',3,'SYAWO','Sophisticated Body Mist','50ml','/products/syawo-body-mist-sophisticated.webp','[\"100% halal and made with a Korean formula\", \"No-gas, water-based perfume body mist\", \"Keeps you feeling fresh despite sweat and a busy day\", \"The pleasant fragrance instantly draws people close\", \"A perfume that becomes your identity\", \"A long-lasting, captivating scent makes you even more attractive\"]',0,17,1,'2026-12-30 10:44:15.587','2026-12-30 10:44:15.587'),(19,'syawo-body-mist-sport','SYAWO Body Mist - Sport',3,'SYAWO','Sport Body Mist','50ml','/products/syawo-body-mist-sport.webp','[\"100% halal and made with a Korean formula\", \"No-gas, water-based perfume body mist\", \"Keeps you feeling fresh despite sweat and a busy day\", \"The pleasant fragrance instantly draws people close\", \"A perfume that becomes your identity\", \"A long-lasting, captivating scent makes you even more attractive\"]',0,18,1,'2026-12-30 10:44:15.590','2026-12-30 10:44:15.590'),(20,'syawo-body-mist-summer','SYAWO Body Mist - Summer',3,'SYAWO','Summer Body Mist','50ml','/products/syawo-body-mist-summer.webp','[\"100% halal and made with a Korean formula\", \"No-gas, water-based perfume body mist\", \"Keeps you feeling fresh despite sweat and a busy day\", \"The pleasant fragrance instantly draws people close\", \"A perfume that becomes your identity\", \"A long-lasting, captivating scent makes you even more attractive\"]',0,19,1,'2026-12-30 10:44:15.593','2026-12-30 10:44:15.593');
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `seo_pages`
--

LOCK TABLES `seo_pages` WRITE;
/*!40000 ALTER TABLE `seo_pages` DISABLE KEYS */;
INSERT INTO `seo_pages` VALUES (1,'/','Home','AML Consumer Care Ltd','AML Consumer Care Ltd. is a Bangladesh-based consumer care company offering quality oral and personal care products, supported by AmLion Malaysia, our strategic manufacturing partner.','AML Consumer Care, Ziya toothpaste, SYAWO body wash, Halal oral care Bangladesh, AmLion Malaysia','AML Consumer Care Ltd','Malaysian Expertise. Trusted Care for Bangladesh. AML Consumer Care is supported by AmLion Malaysia, our strategic manufacturing partner.','/opengraph-image.jpg',NULL,'index, follow','{\"name\": \"AML Consumer Care Ltd\", \"@type\": \"Organization\", \"email\": \"info@aml.com.bd\", \"address\": {\"@type\": \"PostalAddress\", \"streetAddress\": \"House 60, Road 18, Block-J,, Banani, Dhaka-1213, Bangladesh\", \"addressCountry\": \"BD\", \"addressLocality\": \"Dhaka\"}, \"@context\": \"https://schema.org\", \"telephone\": \"01347561160\"}','2026-12-30 14:21:24.189'),(2,'/about','About','About | AML Consumer Care Ltd','AML Consumer Care Ltd. brings quality, innovative and accessible oral and personal care products to Bangladesh, supported by AmLion Malaysia, our strategic manufacturing partner.','About AML Consumer Care, AmLion Malaysia, Halal oral care, leadership team',NULL,NULL,'/opengraph-image.jpg',NULL,'index, follow',NULL,'2026-12-30 14:21:24.195'),(3,'/products','Products','Products | AML Consumer Care Ltd','Explore our growing portfolio of oral and personal care products through our brands, ZIYA and SYAWO.','Ziya toothpaste, Ziya oral spray, Ziya olive oil, SYAWO body wash, SYAWO body mist',NULL,NULL,'/opengraph-image.jpg',NULL,'index, follow',NULL,'2026-12-30 14:21:24.198'),(4,'/career','Careers','Careers | AML Consumer Care Ltd','Join AML Consumer Care and be part of our journey in bringing trusted consumer brands to households across Bangladesh. Search open roles and apply online.','AML careers, FMCG jobs Bangladesh, sales jobs Dhaka',NULL,NULL,'/opengraph-image.jpg',NULL,'index, follow',NULL,'2026-12-30 14:21:24.201'),(5,'/career/apply','Submit CV','Submit your CV | Careers | AML Consumer Care Ltd','Send a general application to the AML Consumer Care Ltd recruitment team.',NULL,NULL,NULL,'/opengraph-image.jpg',NULL,'index, follow',NULL,'2026-12-30 14:21:24.204'),(6,'/career/privacy','Recruitment Privacy','Recruitment privacy notice | AML Consumer Care Ltd','How AML Consumer Care Ltd uses the details candidates send when applying.',NULL,NULL,NULL,NULL,NULL,'index, follow',NULL,'2026-12-30 14:21:24.207'),(7,'/contact','Contact Us','Contact us | AML Consumer Care Ltd','Contact AML Consumer Care Ltd for product information, availability, consumer enquiries and retail or distribution opportunities.','Contact AML Consumer Care, Banani Dhaka office, distributor enquiry',NULL,NULL,'/opengraph-image.jpg',NULL,'index, follow',NULL,'2026-12-30 14:21:24.210');
/*!40000 ALTER TABLE `seo_pages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `site_settings`
--

LOCK TABLES `site_settings` WRITE;
/*!40000 ALTER TABLE `site_settings` DISABLE KEYS */;
INSERT INTO `site_settings` VALUES ('contact','{\"email\": \"info@aml.com.bd\", \"hours\": \"Sun-Thu, 9am to 6pm (BST)\", \"phone\": \"01347561160\", \"address\": [\"House 60, Road 18, Block-J,\", \"Banani, Dhaka-1213, Bangladesh\"], \"entities\": [\"AmLion Toothpaste Mfg. Sdn Bhd\", \"AmLion Personal Care Mfg. Sdn Bhd\"]}','2026-12-30 10:44:15.471'),('footer','{\"credit\": \"Design & Developed by Opseek agency\", \"tagline\": \"AML Consumer Care – supported by AmLion Malaysia as its strategic manufacturing partner\"}','2026-12-30 10:44:15.485'),('hq','{\"lat\": 3.1, \"lon\": 101.6}','2026-12-30 10:44:15.481'),('nav_links','[{\"href\": \"/\", \"label\": \"Home\"}, {\"href\": \"/about\", \"label\": \"About\"}, {\"href\": \"/products\", \"label\": \"Products\"}, {\"href\": \"/career\", \"label\": \"Career\"}, {\"href\": \"/#news\", \"label\": \"News & Media\"}, {\"href\": \"/contact\", \"label\": \"Contact us\"}]','2026-12-30 10:44:15.477'),('whatsapp','{\"href\": \"/contact\", \"label\": \"Ask us\"}','2026-12-30 10:44:15.488');
/*!40000 ALTER TABLE `site_settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `team_members`
--

LOCK TABLES `team_members` WRITE;
/*!40000 ALTER TABLE `team_members` DISABLE KEYS */;
INSERT INTO `team_members` VALUES (1,'Anisur Rahman','CEO','/team/anisur-rahman.webp',0,1,'2026-12-30 10:44:15.621','2026-12-30 10:44:15.621'),(2,'Md. Kamrul Hasan Mehedi','Head of Sales','/team/kamrul-hasan-mehedi.webp',1,1,'2026-12-30 10:44:15.624','2026-12-30 10:44:15.624'),(3,'Khandakar Nazmul Islam','Accounts & Finance','/team/nazmul-islam.webp',2,1,'2026-12-30 10:44:15.627','2026-12-30 10:44:15.627'),(4,'Fayjus Salehin','Distribution','/team/fayjus-salehin.webp',3,1,'2026-12-30 10:44:15.629','2026-12-30 10:44:15.629'),(5,'Md. Shahadat Hossain','Sales & Marketing','/team/shahadat-hossain.webp',4,1,'2026-12-30 10:44:15.631','2026-12-30 10:44:15.631'),(6,'Md. Fahim Ahmed','HR & Admin','/team/fahim-ahmed.webp',5,1,'2026-12-30 10:44:15.634','2026-12-30 10:44:15.634'),(7,'Omar Faruk','Accounts','/team/omar-faruk.webp',6,1,'2026-12-30 10:44:15.636','2026-12-30 10:44:15.636'),(8,'Md. Tawfique Hasan','Branding & Marketing','/team/tawfique-hasan.webp',7,1,'2026-12-30 10:44:15.638','2026-12-30 10:44:15.638'),(9,'Seba Guda','Administration','/team/seba-guda.webp',8,1,'2026-12-30 10:44:15.641','2026-12-30 10:44:15.641');
/*!40000 ALTER TABLE `team_members` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-31  0:02:55
