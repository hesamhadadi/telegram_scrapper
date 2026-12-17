export function toISO(dateVal) {
  if (!dateVal) return null;
  const d = new Date(typeof dateVal === 'number' ? dateVal * 1000 : dateVal);
  return isNaN(d.getTime()) ? null : d.toISOString();
}

// ─── Message parser ───────────────────────────────────────────────────────────

export function parseMessage(msg) {
  const out = {
    id:       msg.id,
    date:     toISO(msg.date),
    text:     msg.message || '',
    views:    msg.views    ?? null,
    forwards: msg.forwards ?? null,
    replies:  msg.replies?.replies ?? null,
    editDate: msg.editDate ? toISO(msg.editDate) : null,
    hasPhoto: false,
    photo:    null,
    media:    null,
  };

  // Entities
  if (msg.entities?.length) {
    out.entities = msg.entities.map(e => ({
      type:   e.className,
      offset: e.offset,
      length: e.length,
      ...(e.url    ? { url: e.url }                    : {}),
      ...(e.userId ? { userId: e.userId?.toString() }  : {}),
    }));
  }

  // Reactions
  if (msg.reactions?.results?.length) {
    out.reactions = msg.reactions.results.map(r => ({
      emoji: r.reaction?.emoticon ?? r.reaction?.documentId?.toString(),
      count: r.count,
    }));
  }

  // Forward origin
  if (msg.fwdFrom) {
    out.forwardedFrom = {
      date:        toISO(msg.fwdFrom.date),
      fromName:    msg.fwdFrom.fromName    ?? null,
      channelPost: msg.fwdFrom.channelPost ?? null,
    };
  }

  // Reply
  if (msg.replyTo) out.replyToMsgId = msg.replyTo.replyToMsgId;

  // Media
  if (msg.media) {
    const m = msg.media;
    if (m.className === 'MessageMediaPhoto') {
      out.hasPhoto = true;
      out.media = { type: 'photo', photoId: m.photo?.id?.toString() };
    } else if (m.className === 'MessageMediaDocument' && m.document) {
      out.media = {
        type:       'document',
        documentId: m.document.id?.toString(),
        mimeType:   m.document.mimeType,
        size:       formatBytes(Number(m.document.size)),
        fileName:   m.document.attributes
                      ?.find(a => a.className === 'DocumentAttributeFilename')
                      ?.fileName ?? null,
      };
    } else if (m.className === 'MessageMediaWebPage' && m.webpage) {
      out.media = {
        type:        'webpage',
        url:         m.webpage.url,
        title:       m.webpage.title        ?? null,
        description: m.webpage.description  ?? null,
      };
    } else if (m.className === 'MessageMediaPoll' && m.poll) {
      out.media = {
        type:     'poll',
        question: m.poll.question?.text ?? m.poll.question,
        answers:  m.poll.answers?.map(a => a.text?.text ?? a.text) ?? [],
      };
    } else {
      out.media = { type: m.className };
    }
  }

  return out;
}
