-- SheetFix (시트픽스) Supabase 마이그레이션 SQL
-- 프로젝트: https://supabase.com/dashboard/project/beoymyybdthxujocnoyb/sql/new
-- 기존 1번 블로그(픽클노트)의 posts 테이블을 깨뜨리지 않고 site_id / status / page_views를 안전하게 추가합니다.

-- 1. 기존 posts 테이블에 site_id 추가 (기존 1번 블로그 글은 'picklenote'로 유지되어 시트픽스와 완전 분리)
ALTER TABLE public.posts
  ADD COLUMN IF NOT EXISTS site_id TEXT NOT NULL DEFAULT 'picklenote';

-- 2. 기존 posts 테이블에 status 컬럼 추가 (기본값 'published', 기존 published boolean 컬럼과 공존)
ALTER TABLE public.posts
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'published';

-- 3. 조회 성능용 인덱스 추가
CREATE INDEX IF NOT EXISTS posts_site_id_published_created_idx
  ON public.posts (site_id, published, created_at DESC);

CREATE INDEX IF NOT EXISTS posts_site_id_category_idx
  ON public.posts (site_id, category);

-- 4. 관리자 전용 방문자 카운터용 page_views 테이블 생성
CREATE TABLE IF NOT EXISTS public.page_views (
  id BIGSERIAL PRIMARY KEY,
  site_id TEXT NOT NULL DEFAULT 'sheet-fix',
  path TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS page_views_site_id_created_idx
  ON public.page_views (site_id, created_at DESC);

ALTER TABLE public.page_views ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'page_views' AND policyname = 'Allow public insert page views'
  ) THEN
    CREATE POLICY "Allow public insert page views"
      ON public.page_views FOR INSERT
      WITH CHECK (true);
  END IF;
END $$;
