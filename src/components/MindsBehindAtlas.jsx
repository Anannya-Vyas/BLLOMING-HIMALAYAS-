import React from 'react';
import { Award, Code2, ExternalLink, Github, User } from 'lucide-react';
import { CREATOR_PROFILE, PROJECT_CREDITS } from '../config/creatorProfile';

function isPlaceholder(val) {
  return !val || (val.startsWith('[') && val.endsWith(']'));
}

export default function MindsBehindAtlas() {
  const hasPhoto = !isPlaceholder(CREATOR_PROFILE.photograph);
  const hasGithub = !isPlaceholder(CREATOR_PROFILE.githubUrl);

  return (
    <div className="space-y-10">
      {/* Section Header */}
      <div>
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#426B4F]">
          Project Author &amp; Credits
        </span>
        <h2 className="mt-1 font-editorial text-4xl font-bold text-[#163B2D] sm:text-5xl">
          About the Creator
        </h2>
        <p className="mt-1 text-sm text-[#163B2D]/75">
          Built as a B.Tech Data Analytics &amp; Visualization project exploring Himalayan biodiversity.
        </p>
      </div>

      {/* Clean Editorial Author Card (No dark box, no circular crop) */}
      <div className="overflow-hidden rounded-[2rem] border border-[#C7D5C0] bg-white p-6 shadow-sm sm:p-8">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          {/* Natural Portrait Frame */}
          <div className="lg:col-span-4">
            {hasPhoto ? (
              <div className="overflow-hidden rounded-2xl border border-[#C7D5C0] bg-[#F7F5EC]">
                <img
                  src={CREATOR_PROFILE.photograph}
                  alt={CREATOR_PROFILE.name}
                  className="aspect-[4/5] w-full object-cover object-top"
                />
              </div>
            ) : (
              <div className="flex aspect-[4/5] w-full flex-col items-center justify-center rounded-2xl border border-dashed border-[#C7D5C0] bg-[#F7F5EC] text-[#426B4F]">
                <User className="h-12 w-12" />
              </div>
            )}
          </div>

          {/* Author Info, Project Overview & Tech Stack */}
          <div className="space-y-5 lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#C7D5C0]/60 pb-5">
              <div>
                <h3 className="font-editorial text-3xl font-bold text-[#163B2D] sm:text-4xl">
                  {CREATOR_PROFILE.name}
                </h3>
                <p className="mt-1 text-sm font-medium text-[#426B4F]">
                  {CREATOR_PROFILE.academicBackground}
                </p>
              </div>

              {hasGithub && (
                <a
                  href={CREATOR_PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#C7D5C0] bg-[#F7F5EC] px-4 py-2 text-xs font-semibold text-[#163B2D] transition hover:border-[#426B4F] hover:bg-[#C7D5C0]/35"
                >
                  <Github className="h-3.5 w-3.5 text-[#426B4F]" />
                  <span>GitHub Repository</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>

            <p className="text-base leading-relaxed text-[#163B2D]/88">
              {CREATOR_PROFILE.vision}
            </p>

            {CREATOR_PROFILE.bio && !isPlaceholder(CREATOR_PROFILE.bio) && (
              <blockquote className="border-l-2 border-[#92745B] pl-4 font-editorial text-xl italic text-[#92745B]">
                {CREATOR_PROFILE.bio}
              </blockquote>
            )}

            <div>
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#426B4F]">
                <Code2 className="h-4 w-4" />
                <span>Tools &amp; Technologies Used</span>
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {CREATOR_PROFILE.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-[#C7D5C0] bg-[#F7F5EC] px-3.5 py-1 text-xs font-medium text-[#163B2D]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Acknowledgements & Credits Grid */}
      <div className="rounded-3xl border border-[#C7D5C0] bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-5 flex items-center gap-2">
          <Award className="h-5 w-5 text-[#426B4F]" />
          <h3 className="font-editorial text-2xl font-bold text-[#163B2D]">
            Data Sources &amp; Acknowledgements
          </h3>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {PROJECT_CREDITS.map((group) => (
            <div
              key={group.category}
              className="rounded-2xl border border-[#C7D5C0]/70 bg-[#F7F5EC]/60 p-4"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-[#426B4F]">
                {group.category}
              </p>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#163B2D]/85">
                {group.items.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
