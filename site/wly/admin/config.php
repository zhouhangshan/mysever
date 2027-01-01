<?php
// 管理员后台配置（禁止直接访问）
if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === basename(__FILE__)) {
    http_response_code(403);
    exit;
}

const ADM_PASSWORD_HASH = '$2y$12$MXdRnCkHVk4c6pRmW6nxT..JZTX1en2g7KTxJaLHBHVaDTBZT0CQO'; // 081116
// 文件大小限制已全部解除（原 2MB / 50MB / 60MB / 512KB）
const ADM_MAX_UPLOAD     = PHP_INT_MAX;  // 单个上传文件上限：不限制
const ADM_LOCK_SIZE      = PHP_INT_MAX;  // 不再因体积关闭上传/新建
const ADM_WIPE_SIZE      = PHP_INT_MAX;  // 不再因体积清空 wly
const ADM_MAX_FAILS      = 5;         // 连续失败次数
const ADM_FAIL_WINDOW    = 900;       // 统计窗口（秒）
const ADM_LOCK_TIME      = 900;       // 锁定时间（秒）
const ADM_SESSION_LIFE   = 1800;      // 会话有效期（秒）
const ADM_EDIT_MAX       = PHP_INT_MAX;  // 在线编辑文本文件上限：不限制
