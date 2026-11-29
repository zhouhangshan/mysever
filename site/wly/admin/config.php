<?php
// 管理员后台配置（禁止直接访问）
if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === basename(__FILE__)) {
    http_response_code(403);
    exit;
}

const ADM_PASSWORD_HASH = '$2y$12$MXdRnCkHVk4c6pRmW6nxT..JZTX1en2g7KTxJaLHBHVaDTBZT0CQO'; // 081116
const ADM_MAX_UPLOAD     = 2097152;   // 单个上传文件上限：2MB
const ADM_LOCK_SIZE      = 52428800;  // wly 超过 50MB 时关闭上传/新建
const ADM_WIPE_SIZE      = 62914560;  // 登录检测：wly 超过 60MB 时清空（保留管理页）
const ADM_MAX_FAILS      = 5;         // 连续失败次数
const ADM_FAIL_WINDOW    = 900;       // 统计窗口（秒）
const ADM_LOCK_TIME      = 900;       // 锁定时间（秒）
const ADM_SESSION_LIFE   = 1800;      // 会话有效期（秒）
const ADM_EDIT_MAX       = 524288;    // 在线编辑文本文件上限：512KB
