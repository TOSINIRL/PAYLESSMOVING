<?php
header('Content-Type: application/json');
header('Cache-Control: public, max-age=120');

$token = 'PASTE_HIS_60_DAY_TOKEN_HERE';
$host = 'graph.' . 'instagram.com';
$version = 'v21.0';

$meUrl = "https://{$host}/{$version}/me?fields=id,username&access_token=" . urlencode($token);
$meResponse = @file_get_contents($meUrl);

if ($meResponse === false) {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to reach Instagram API']);
    exit;
}

$meData = json_decode($meResponse, true);
if (!isset($meData['id'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid token or account not Business/Creator', 'details' => $meData]);
    exit;
}

$storiesUrl = "https://{$host}/{$version}/" . $meData['id'] . "/stories?fields=id,media_type,media_url,thumbnail_url,timestamp&access_token=" . urlencode($token);
$storiesResponse = @file_get_contents($storiesUrl);
$storiesData = json_decode($storiesResponse, true);

echo json_encode([
    'username' => $meData['username'],
    'stories' => $storiesData['data'] ?? []
]);
