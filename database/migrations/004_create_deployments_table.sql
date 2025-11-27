-- Create deployments table
CREATE TABLE IF NOT EXISTS deployments (
  id VARCHAR(36) PRIMARY KEY,
  microsite_id VARCHAR(36) NOT NULL,
  provider ENUM('vercel', 'netlify') NOT NULL,
  deployment_url VARCHAR(512) NOT NULL,
  status ENUM('pending', 'success', 'failed', 'rolled_back') NOT NULL DEFAULT 'pending',
  deployed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_microsite_id (microsite_id),
  INDEX idx_status (status),
  FOREIGN KEY (microsite_id) REFERENCES microsites(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
