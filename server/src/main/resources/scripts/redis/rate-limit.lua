local retry_after = 0

for i = 1, #KEYS do
    local limit = tonumber(ARGV[(i - 1) * 2 + 1])
    local window = tonumber(ARGV[(i - 1) * 2 + 2])

    local current = tonumber(redis.call('GET', KEYS[i]) or '0')
    local ttl = redis.call('PTTL', KEYS[i])

    if ttl == -1 then
        redis.call('PEXPIRE', KEYS[i], window)
        ttl = window
    end

    if current >= limit then
        retry_after = math.max(
            retry_after,
            math.max(1, math.ceil(ttl / 1000))
        )
    end
end

if retry_after > 0 then
    return retry_after
end

for i = 1, #KEYS do
    local window = tonumber(ARGV[(i - 1) * 2 + 2])
    local count = redis.call('INCR', KEYS[i])

    if count == 1 then
        redis.call('PEXPIRE', KEYS[i], window)
    end
end

return 0