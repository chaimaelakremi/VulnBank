# VulnBank — local lab convenience targets. LOCAL ONLY.
.PHONY: install migrate seed reset dump dev server client solutions

install:    ## install server + client deps
	cd server && npm install && cd ../client && npm install && npm install

migrate:    ## create/verify DB schema from database/schema.sql (idempotent)
	cd server && npm run migrate

seed:       ## seed data from database/seed.sql + regenerate SOLUTIONS.md
	cd server && npm run seed

reset:      ## DROP + recreate + reseed from database/reset.sql + regenerate SOLUTIONS.md
	cd server && npm run reset

dump:       ## export current DB to database/dump.sql (mysqldump)
	cd server && npm run dump

dev:        ## run API + web together
	npm run dev

server:     ## run API only
	cd server && npm run dev

client:     ## run web only
	cd client && npm run dev

solutions:  ## regenerate SOLUTIONS.md
	cd server && node scripts/gen-solutions.js
