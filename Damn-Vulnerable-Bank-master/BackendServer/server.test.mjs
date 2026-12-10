import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { test } from 'node:test';
import { createBankServer } from './server.mjs';

test('authenticated demo transfers are atomic, private and safe to retry', async () => {
    const server = createBankServer(':memory:').listen(0, '127.0.0.1');
    await once(server, 'listening');
    try {
        const baseUrl = `http://127.0.0.1:${server.address().port}/api`;
        const request = async (route, { body, token, method = body ? 'POST' : 'GET' } = {}) => {
            const headers = {};
            if (body) headers['Content-Type'] = 'application/json';
            if (token) headers.Authorization = `Bearer ${token}`;
            const response = await fetch(`${baseUrl}/${route}`, { method, headers, body: body && JSON.stringify(body) });
            return { status: response.status, data: await response.json() };
        };
        const password = 'demo-test-only-long-password';
        assert.equal((await request('health')).status, 200);
        assert.equal((await request('account')).status, 401);
        for (const username of ['alice', 'bob', 'carol']) {
            assert.equal((await request('register', { body: { username, password } })).status, 201);
        }
        const alice = (await request('login', { body: { username: 'alice', password } })).data.token;
        const bob = (await request('login', { body: { username: 'bob', password } })).data.token;
        const carol = (await request('login', { body: { username: 'carol', password } })).data.token;
        assert.equal((await request('beneficiaries', { token: alice, body: { recipient: 'bob' } })).status, 200);
        const body = { recipient: 'bob', cents: 250, requestId: randomUUID() };
        assert.equal((await request('transfers', { token: alice, body })).status, 200);
        assert.equal((await request('transfers', { token: alice, body })).status, 200);
        assert.equal((await request('transfers', { token: alice, body: { ...body, cents: 251 } })).status, 409);
        assert.equal((await request('transfers', { token: alice, body: { ...body, cents: 20000, requestId: randomUUID() } })).status, 409);
        assert.equal((await request('account', { token: alice })).data.balance, 9750);
        assert.equal((await request('account', { token: bob })).data.balance, 10250);
        assert.equal((await request('transfers', { token: bob })).data.transfers.length, 1);
        assert.deepEqual((await request('transfers', { token: carol })).data.transfers, []);
        assert.equal((await request('logout', { token: alice, method: 'POST' })).status, 200);
        assert.equal((await request('account', { token: alice })).status, 401);
    } finally {
        await new Promise(resolve => server.close(resolve));
    }
});
