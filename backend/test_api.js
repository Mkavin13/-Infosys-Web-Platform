const http = require('http');

const loginData = JSON.stringify({
    username: 'testuser123',
    password: 'password123'
});

const req = http.request({
    hostname: 'localhost',
    port: 8081,
    path: '/api/auth/login',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': loginData.length
    }
}, res => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
        const token = JSON.parse(data).token;
        if (!token) {
            console.log('Login failed:', data);
            return;
        }
        
        console.log('Login successful, fetching summary...');
        const sumReq = http.request({
            hostname: 'localhost',
            port: 8081,
            path: '/api/analytics/summary',
            method: 'GET',
            headers: {
                'Authorization': 'Bearer ' + token
            }
        }, sumRes => {
            let sumData = '';
            sumRes.on('data', chunk => sumData += chunk);
            sumRes.on('end', () => {
                console.log('Summary status:', sumRes.statusCode);
                console.log('Summary response:', sumData);
            });
        });
        sumReq.end();
    });
});
req.write(loginData);
req.end();
