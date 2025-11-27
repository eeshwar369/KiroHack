-- Create microsites table
CREATE TABLE IF NOT EXISTS microsites (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  theme ENUM('geocities', 'bbs', 'neon') NOT NULL,
  prompt TEXT NOT NULL,
  status ENUM('generating', 'ready', 'deployed', 'failed') NOT NULL DEFAULT 'generating',
  bundle_path VARCHAR(512),
  preview_url VARCHAR(512),
  deployment_url VARCHAR(512),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_created_at (created_at),
  INDEX idx_theme (theme),
  INDEX idx_status (status),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
