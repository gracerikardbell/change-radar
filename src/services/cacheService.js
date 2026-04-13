import { db } from "../db/database.js";

const MAX_CACHE_ENTRIES = 12;

const getCacheStatement = db.prepare(`
  SELECT *
  FROM analysis_cache
  WHERE portfolio_hash = ?
`);

const setCacheStatement = db.prepare(`
  INSERT INTO analysis_cache (portfolio_hash, conflicts, recommendations, generated_at)
  VALUES (@portfolioHash, @conflicts, @recommendations, @generatedAt)
  ON CONFLICT(portfolio_hash) DO UPDATE SET
    conflicts = excluded.conflicts,
    recommendations = excluded.recommendations,
    generated_at = excluded.generated_at
`);

const pruneStatement = db.prepare(`
  DELETE FROM analysis_cache
  WHERE portfolio_hash NOT IN (
    SELECT portfolio_hash
    FROM analysis_cache
    ORDER BY generated_at DESC
    LIMIT @maxEntries
  )
`);

function getCache(hash) {
  const row = getCacheStatement.get(hash);

  if (!row) {
    return null;
  }

  return {
    portfolioHash: row.portfolio_hash,
    conflicts: JSON.parse(row.conflicts),
    recommendations: JSON.parse(row.recommendations),
    generatedAt: row.generated_at
  };
}

function setCache(hash, conflicts, recommendations) {
  setCacheStatement.run({
    portfolioHash: hash,
    conflicts: JSON.stringify(conflicts),
    recommendations: JSON.stringify(recommendations),
    generatedAt: new Date().toISOString()
  });
  pruneStatement.run({
    maxEntries: MAX_CACHE_ENTRIES
  });
}

export { getCache, MAX_CACHE_ENTRIES, setCache };
