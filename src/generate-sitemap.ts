import * as fs from "fs";
import * as path from "path";

//@ts-ignore
import { SitemapStream, streamToPromise } from "sitemap";
import { allLanguages, domain } from "./app/shared/constants/languages";

// Use process.cwd() instead of declaring __dirname to avoid SyntaxErrors in Node 22+
const rootDir = process.cwd();
const baseRoutes = ["/", "/staking"];

async function generateSitemap() {
    const sitemapStream = new SitemapStream({ hostname: domain });

    baseRoutes.forEach(routePath => {
        const alternatelinks = allLanguages.map(lang => ({
            lang: lang.value,
            href: lang.value === "en"
                ? `${domain}${routePath === "/" ? "" : routePath}`
                : `${domain}/${lang.value}${routePath === "/" ? "" : routePath}`,
        }));

        allLanguages.forEach(mainLang => {
            const url = mainLang.value === "en"
                ? `${domain}${routePath === "/" ? "" : routePath}`
                : `${domain}/${mainLang.value}${routePath === "/" ? "" : routePath}`;

            sitemapStream.write({
                url: url,
                priority: 1.0,
                alternates: alternatelinks.filter(alt => alt.lang !== mainLang.value),
            });
        });
    });

    sitemapStream.end();

    const sitemapBuffer = await streamToPromise(sitemapStream);
    const sitemapXml = sitemapBuffer.toString().replace(`<loc>${domain}/</loc>`, `<loc>${domain}</loc>`);

    // Updated path to use rootDir
    const outputPath = path.resolve(rootDir, "./dist/my-ssr-app/browser/sitemap.xml");

    // Ensure directory exists before writing
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, sitemapXml);

    console.log('✅ Sitemap generated successfully!');
}

function generateRobotsTxt() {
    const allowedPaths = ['/assets/'];
    const robotsTxtContent = `
# **********************************************
# Date: ${new Date().toISOString()}
# **********************************************

User-agent: *
Allow: ${allowedPaths.join(', ')}

Sitemap: ${domain}/sitemap.xml
`;

    const outputPath = path.resolve(rootDir, "./dist/my-ssr-app/browser/robots.txt");
    fs.writeFileSync(outputPath, robotsTxtContent.trim(), 'utf-8');

    console.log('✅ Robots.txt generated successfully!');
}

generateSitemap();
generateRobotsTxt();
