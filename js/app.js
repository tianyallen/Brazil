/**
 * 巴西国家队 — 五星桑巴
 * 纯静态，file:// 直接运行
 */
(function () {
  'use strict';

  /* ==================== 数据加载器 ==================== */
  var DataLoader = {
    _data: {
      'world-cups': window.WORLD_CUPS_DATA,
      'matches': window.MATCHES_DATA,
      'players': window.PLAYERS_DATA,
      'honors': window.HONORS_DATA,
      'squad': window.SQUAD_2026_DATA
    },
    getWorldCups: function () { var d = this._data['world-cups']; return d ? d.tournaments : []; },
    getPlayers: function () { var d = this._data['players']; return d ? d.players : []; },
    getMatches: function () { return this._data['matches'] ? this._data['matches'].matches : []; },
    getHonors: function () { return this._data['honors'] || { honors: [], stats: {} }; },
    getSquad: function () { return this._data['squad'] || { squad: [], coach: null, formations: {} }; },
    getHeadToHead: function () {
      var tournaments = this.getWorldCups(), map = {};
      tournaments.forEach(function (t) {
        t.matches.forEach(function (m) {
          if (m.brazilScore === null) return;
          var opp = m.opponent;
          if (!map[opp]) map[opp] = { opponent: opp, played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0 };
          map[opp].played++;
          map[opp].goalsFor += m.brazilScore;
          map[opp].goalsAgainst += m.opponentScore;
          if (m.brazilScore > m.opponentScore) map[opp].wins++;
          else if (m.brazilScore < m.opponentScore) map[opp].losses++;
          else map[opp].draws++;
        });
      });
      return Object.values(map).sort(function (a, b) { return b.played - a.played; });
    }
  };

  /* ==================== 工具函数 ==================== */
  var MONTHS = ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'];

  function fmtDM(d) { var dt = new Date(d + 'T00:00:00'); return (dt.getMonth()+1)+'月'+dt.getDate()+'日'; }
  function formatDate(d) { var dt = new Date(d + 'T00:00:00'); return { day: dt.getDate(), month: MONTHS[dt.getMonth()] }; }

  function statusBadge(m) {
    if (m.brazilScore === null) return '<span class="status-badge upcoming">即将</span>';
    if (m.brazilScore > m.opponentScore) return '<span class="status-badge win">胜</span>';
    if (m.brazilScore < m.opponentScore) return '<span class="status-badge loss">负</span>';
    return '<span class="status-badge draw">平</span>';
  }
  function scoreClass(m) {
    if (m.brazilScore === null) return '';
    if (m.brazilScore > m.opponentScore) return '';
    if (m.brazilScore < m.opponentScore) return 'loss';
    return 'draw';
  }

  function computeStats(tournaments) {
    var tm = 0, w = 0, d = 0, l = 0, gf = 0, ga = 0, gm = {};
    tournaments.forEach(function (t) {
      t.matches.forEach(function (m) {
        if (m.brazilScore === null) return;
        tm++; gf += m.brazilScore; ga += m.opponentScore;
        if (m.brazilScore > m.opponentScore) w++;
        else if (m.brazilScore < m.opponentScore) l++;
        else d++;
        m.goals.forEach(function (g) { gm[g.player] = (gm[g.player]||0)+1; });
      });
    });
    var te = Object.entries(gm).sort(function (a,b) { return b[1]-a[1]; });
    return {
      championships: tournaments.filter(function (t) { return t.isChampion; }).length,
      totalMatches: tm, wins: w, draws: d, losses: l, goalsFor: gf, goalsAgainst: ga,
      winRate: tm ? Math.round((w/tm)*100) : 0,
      worldCupTopScorer: te.length ? { name: te[0][0], goals: te[0][1] } : null
    };
  }

  var POS_LABELS = { goalkeeper: '门将', defender: '后卫', midfielder: '中场', forward: '前锋' };
  var POS_ORDER = ['goalkeeper', 'defender', 'midfielder', 'forward'];

  function posIcon(k) {
    if (k === 'goalkeeper') return '🧤';
    if (k === 'defender') return '🛡️';
    if (k === 'midfielder') return '🎯';
    return '⚽';
  }

  /* ==================== 首页 ==================== */
  function renderLiveBanner(t) {
    var next = t.upcomingMatch;
    var done = t.matches.filter(function (m) { return m.status === 'completed'; });
    var last = done[done.length-1];
    return '<div class="live-banner">'+
      '<div><span class="live-tag">🔴 实时</span>'+
      '<div style="margin-top:8px;font-size:0.9rem;color:#9CA3AF;">2026 世界杯</div>'+
      '<div style="font-weight:800;font-size:1.1rem;">'+t.result+'</div></div>'+
      '<div class="match-info">'+
      '<div class="team"><div class="flag">🇧🇷</div><div class="name">巴西</div></div>'+
      '<div class="vs">'+(last?last.score:'—')+'</div>'+
      '<div class="team"><div class="flag">🏆</div><div class="name">C组</div></div></div>'+
      '<div class="match-meta"><strong>下一场比赛</strong><br>'+fmtDM(next.date)+'<br>🇧🇷 vs 🇯🇵 '+next.opponent+
      '<br><small>'+next.stage+' · '+next.venue+'</small></div></div>';
  }

  function renderHome() {
    var tournaments = DataLoader.getWorldCups();
    var matches = DataLoader.getMatches();
    var stats = computeStats(tournaments);
    var liveTournament = tournaments.find(function (t) { return t.isLive; });
    return '<section class="hero"><h1>🇧🇷 <span>巴西</span>国家队</h1>'+
      '<p>世界足坛最伟大的球队 — 五星桑巴</p><div class="stars">🏆🏆🏆🏆🏆</div></section>'+
      (liveTournament ? renderLiveBanner(liveTournament) : '')+
      '<div class="container"><div class="stats-grid">'+
      '<div class="stat-card"><div class="stat-icon">🏆</div><div class="stat-value">'+stats.championships+'</div><div class="stat-label">世界杯冠军</div></div>'+
      '<div class="stat-card"><div class="stat-icon">📊</div><div class="stat-value">'+stats.totalMatches+'</div><div class="stat-label">世界杯比赛</div></div>'+
      '<div class="stat-card"><div class="stat-icon">⚽</div><div class="stat-value">'+stats.goalsFor+'</div><div class="stat-label">总进球数</div></div>'+
      '<div class="stat-card"><div class="stat-icon">✅</div><div class="stat-value">'+stats.winRate+'%</div><div class="stat-label">胜率</div></div>'+
      '<div class="stat-card"><div class="stat-icon">🎯</div><div class="stat-value">'+(stats.worldCupTopScorer?stats.worldCupTopScorer.goals:0)+'</div><div class="stat-label">世界杯最佳射手</div></div>'+
      '</div><h2 class="section-title"><span class="icon">📅</span> 近期比赛</h2><div class="recent-matches">'+
      matches.slice(0,5).map(function (m) {
        return '<div class="match-card"><span class="match-date">'+fmtDM(m.date)+'</span>'+
        '<div class="match-teams">🇧🇷 巴西 <span style="color:#6B7280">vs</span> '+m.opponent+'</div>'+
        '<span class="match-score">'+m.score+'</span><span class="match-comp">'+m.competition+'</span>'+statusBadge(m)+'</div>';
      }).join('')+'</div></div>';
  }

  /* ==================== 世界杯页面 (含阵容) ==================== */
  function renderLineup(m) {
    if (!m.formation || !m.startingXI || !m.startingXI.length) return '';
    var formationName = m.formation;
    var xi = m.startingXI;
    var subs = m.substitutes || [];

    // Build position rows based on formation
    var rows = [];
    if (formationName === '4-3-3') {
      rows = [
        { label: '', cells: [{col:3, p: xi.find(function(x){return x.position==='GK'})}] },
        { label: '', cells: [
          {col:1, p: xi.find(function(x){return x.position==='RB'})},
          {col:2, p: xi.find(function(x){return x.position==='CB'&&x.name.indexOf('米利唐')>-1}) || xi.find(function(x){return x.position==='CB'})},
          {col:4, p: xi.find(function(x){return x.position==='CB'&&x.name.indexOf('马尔基尼奥斯')>-1}) || xi.filter(function(x){return x.position==='CB'})[1]},
          {col:5, p: xi.find(function(x){return x.position==='LB'})}
        ]},
        { label: '', cells: [
          {col:2, p: xi.find(function(x){return x.position==='CM'&&x.name.indexOf('帕奎塔')>-1}) || xi.filter(function(x){return x.position==='CM'})[1]},
          {col:3, p: xi.find(function(x){return x.position==='CDM'})},
          {col:4, p: xi.find(function(x){return x.position==='CM'&&x.name.indexOf('乔林顿')>-1}) || xi.filter(function(x){return x.position==='CM'})[0]}
        ]},
        { label: '', cells: [
          {col:1, p: xi.find(function(x){return x.position==='RW'})},
          {col:5, p: xi.find(function(x){return x.position==='LW'})}
        ]},
        { label: '', cells: [
          {col:3, p: xi.find(function(x){return x.position==='ST'}) || xi.find(function(x){return x.position==='CAM'})}
        ]}
      ];
    } else if (formationName === '4-2-3-1') {
      rows = [
        { label: '', cells: [{col:3, p: xi.find(function(x){return x.position==='GK'})}] },
        { label: '', cells: [
          {col:1, p: xi.find(function(x){return x.position==='RB'})},
          {col:2, p: xi.find(function(x){return x.position==='CB'&&x.name.indexOf('加布里埃尔')>-1}) || xi.filter(function(x){return x.position==='CB'})[0]},
          {col:4, p: xi.find(function(x){return x.position==='CB'&&x.name.indexOf('马尔基尼奥斯')>-1}) || xi.filter(function(x){return x.position==='CB'})[1]},
          {col:5, p: xi.find(function(x){return x.position==='LB'})}
        ]},
        { label: '', cells: [
          {col:2, p: xi.filter(function(x){return x.position==='CDM'})[0]},
          {col:4, p: xi.filter(function(x){return x.position==='CDM'})[1]}
        ]},
        { label: '', cells: [
          {col:1, p: xi.find(function(x){return x.position==='RW'})},
          {col:3, p: xi.find(function(x){return x.position==='CAM'})},
          {col:5, p: xi.find(function(x){return x.position==='LW'})}
        ]},
        { label: '', cells: [
          {col:3, p: xi.find(function(x){return x.position==='ST'})}
        ]}
      ];
    }

    var lineupHTML = rows.map(function (r, ri) {
      var cols = [];
      for (var i = 1; i <= 5; i++) {
        var cell = r.cells.find(function (c) { return c.col === i; });
        if (cell && cell.p) {
          cols.push('<div class="field-pos col-'+i+'">'+
            '<div class="field-player"><span class="fp-num">'+cell.p.number+'</span>'+
            '<span class="fp-name">'+cell.p.name+'</span></div></div>');
        } else {
          cols.push('<div class="field-pos col-'+i+'"></div>');
        }
      }
      return '<div class="field-row">'+cols.join('')+'</div>';
    }).join('');

    return ''+
      '<div class="lineup-section">'+
        '<h4>📋 阵型：<span class="formation-badge">'+formationName+'</span></h4>'+
        '<div class="field-wrap"><div class="football-field">'+lineupHTML+'</div></div>'+
        '<div class="lineup-lists">'+
          '<div class="lineup-col"><h5>首发阵容</h5>'+
            xi.map(function (p) {
              return '<div class="lineup-player"><span class="lp-num">'+p.number+'</span> '+p.name+' <span class="lp-pos">'+p.position+'</span></div>';
            }).join('')+
          '</div>'+
          (subs.length ? '<div class="lineup-col"><h5>替补上场</h5>'+
            subs.map(function (s) {
              return '<div class="lineup-player sub"><span class="lp-num">'+s.number+'</span> '+s.name+
                ' <span class="lp-sub-info">'+s.minuteIn+'\' ↑ 换下 '+s.replaced+'</span></div>';
            }).join('')+
          '</div>' : '')+
        '</div>'+
      '</div>';
  }

  function renderWorldCup() {
    var tournaments = DataLoader.getWorldCups();
    var sorted = tournaments.slice().sort(function (a, b) {
      if (a.isLive) return -1; if (b.isLive) return 1; return b.year - a.year;
    });
    var html = '<div class="container"><h2 class="section-title"><span class="icon">🏆</span> 世界杯征战史</h2><div class="timeline">';
    sorted.forEach(function (t) {
      html += '<div class="timeline-item'+(t.isChampion?' champion':'')+(t.isLive?' live':'')+'">'+
        '<div class="timeline-dot"></div>'+
        '<div class="timeline-card'+(t.isChampion?' champion-card':'')+(t.isLive?' live-card':'')+'" onclick="this.classList.toggle(\'open\')">'+
        '<div class="timeline-header"><span><span class="year">'+t.year+'</span>'+
        (t.isLive?'<span class="live-tag" style="margin-left:8px;">进行中</span>':'')+'</span>'+
        '<span class="result'+(t.isChampion?' champion':'')+'">'+t.stage+'</span>'+
        '<span class="host">'+t.host+'</span></div>'+
        (t.coach?'<div style="font-size:0.8rem;color:#9CA3AF;margin-top:4px;">主教练：'+t.coach+' · '+(t.group||'')+'</div>':'')+
        (t.groupRecord?'<div style="font-size:0.8rem;color:#9CA3AF;margin-top:2px;">小组：'+t.qualification+' · '+t.groupRecord.played+'场 '+t.groupRecord.won+'胜 '+t.groupRecord.drawn+'平 '+t.groupRecord.lost+'负 · 进'+t.groupRecord.goalsFor+' 失'+t.groupRecord.goalsAgainst+'</div>':'')+
        '<div class="timeline-matches">';
      t.matches.forEach(function (m) {
        html += '<div class="tmatch"><span class="tstage">'+m.stage+'</span>'+
          '<span class="topp">'+fmtDM(m.date)+' · '+m.opponent+'</span>'+
          '<span class="tscore '+scoreClass(m)+'">'+m.score+'</span>'+
          (m.status?'<span class="tstatus '+m.status+'">'+(m.status==='completed'?'✅':'⏳')+'</span>':'')+
          (m.goals.length?'<span class="tgoals">⚽ '+m.goals.map(function(g){return g.player+' '+g.minute+'\'';}).join(', ')+'</span>':'')+
          (m.note?'<span class="tnote">📝 '+m.note+'</span>':'');
        // Render lineup if present
        if (m.formation && m.startingXI && m.startingXI.length) {
          html += renderLineup(m);
        }
        html += '</div>';
      });
      html += '</div></div></div>';
    });
    html += '</div></div>';
    return html;
  }

  /* ==================== 2026 球队名单 ==================== */
  function renderSquad() {
    var data = DataLoader.getSquad();
    var squad = data.squad;
    var coach = data.coach;

    var html = '<div class="container">'+
      '<h2 class="section-title"><span class="icon">👥</span> 2026世界杯 · 巴西队大名单</h2>';

    // Coach card
    if (coach) {
      html += '<div class="coach-card"><div class="coach-icon">🧑‍🏫</div>'+
        '<div><strong>'+coach.name+'</strong><br><small>主教练 · '+coach.nationality+' · 自 '+coach.since+' 年起执教</small></div></div>';
    }

    // Position filter tabs
    html += '<div class="filter-tabs"><button class="filter-btn active" onclick="window.squadFilter(\'all\',this)">全部 ('+squad.length+')</button>';
    POS_ORDER.forEach(function (k) {
      var count = squad.filter(function (p) { return p.positionKey === k; }).length;
      html += '<button class="filter-btn" onclick="window.squadFilter(\''+k+'\',this)">'+posIcon(k)+' '+POS_LABELS[k]+' ('+count+')</button>';
    });
    html += '</div>';

    // Player grid
    html += '<div class="squad-grid">';
    squad.forEach(function (p) {
      html += '<div class="squad-card" data-pos="'+p.positionKey+'" onclick="window.showPlayerDetail(\''+p.id+'\')">'+
        '<div class="sc-num">'+p.number+'</div>'+
        '<div class="sc-info"><div class="sc-name">'+p.name+' <small>'+p.nameEn+'</small></div>'+
        '<div class="sc-pos">'+posIcon(p.positionKey)+' '+p.position+' · '+p.club+'</div>'+
        '<div class="sc-stats"><span>出场 '+p.caps+'</span><span>进球 '+p.goals+'</span><span>'+p.age+'岁</span></div></div>'+
        '<div class="sc-arrow">›</div>'+
      '</div>';
    });
    html += '</div></div>';

    return html;
  }

  // Global filter function
  window.squadFilter = function (pos, btn) {
    document.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.remove('active'); });
    btn.classList.add('active');
    document.querySelectorAll('.squad-card').forEach(function (c) {
      c.style.display = (pos === 'all' || c.getAttribute('data-pos') === pos) ? '' : 'none';
    });
  };

  /* ==================== 球员详情 ==================== */
  window.showPlayerDetail = function (id) {
    var data = DataLoader.getSquad();
    var player = data.squad.find(function (p) { return p.id === id; });
    if (!player) return;

    // Find matches this player appeared in
    var tournaments = DataLoader.getWorldCups();
    var t2026 = tournaments.find(function (t) { return t.year === 2026; });
    var appearances = [];
    if (t2026) {
      t2026.matches.forEach(function (m) {
        if (m.status !== 'completed') return;
        var inXI = m.startingXI && m.startingXI.some(function (x) { return x.number === player.number; });
        var inSubs = m.substitutes && m.substitutes.some(function (s) { return s.number === player.number; });
        if (inXI || inSubs) {
          appearances.push({
            match: m,
            started: !!inXI,
            subInfo: m.substitutes ? m.substitutes.find(function (s) { return s.number === player.number; }) : null
          });
        }
      });
    }

    var html = '<div class="container">'+
      '<button class="back-btn" onclick="window.history.back(); window.location.hash=\'#/squad\';">← 返回名单</button>'+
      '<div class="player-detail">'+
        '<div class="pd-header">'+
          '<div class="pd-num">'+player.number+'</div>'+
          '<div class="pd-main">'+
            '<div class="pd-name">'+player.name+'</div>'+
            '<div class="pd-name-en">'+player.nameEn+'</div>'+
            '<div class="pd-pos">'+posIcon(player.positionKey)+' '+player.position+' · '+player.club+'</div>'+
          '</div>'+
        '</div>'+
        '<div class="pd-stats-grid">'+
          '<div class="pd-stat"><div class="val">'+player.age+'</div><div class="lbl">年龄</div></div>'+
          '<div class="pd-stat"><div class="val">'+player.height+'</div><div class="lbl">身高</div></div>'+
          '<div class="pd-stat"><div class="val">'+player.caps+'</div><div class="lbl">国家队出场</div></div>'+
          '<div class="pd-stat"><div class="val">'+player.goals+'</div><div class="lbl">国家队进球</div></div>'+
        '</div>'+
        '<div class="pd-bio">'+player.bio+'</div>'+
        '<div class="pd-section"><h3>参加世界杯</h3><div class="pd-tags">'+
          player.worldCups.map(function (y) { return '<span class="pd-tag">'+y+'</span>'; }).join('')+
        '</div></div>';

    // 2026 match appearances
    if (appearances.length) {
      html += '<div class="pd-section"><h3>2026世界杯出场记录</h3>';
      appearances.forEach(function (a) {
        var m = a.match;
        var goalsInMatch = m.goals.filter(function (g) { return g.player === player.name || g.player === player.nameEn; });
        html += '<div class="pd-match-card">'+
          '<div class="pdm-date">'+fmtDM(m.date)+'</div>'+
          '<div class="pdm-info"><strong>'+m.opponent+' '+m.score+'</strong><br>'+
          '<small>'+m.stage+' · '+m.venue+'</small><br>'+
          '<span class="pdm-role">'+(a.started ? '首发' : '替补 '+(a.subInfo?a.subInfo.minuteIn+'\' 上场':'')+'')+'</span>'+
          (goalsInMatch.length ? '<span class="pdm-goal">⚽ '+goalsInMatch.map(function(g){return g.minute+'\'';}).join(', ')+'</span>' : '')+
          '</div></div>';
      });
      html += '</div>';
    }

    html += '</div></div>';

    // Replace main content
    document.getElementById('app').innerHTML = html;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /* ==================== 传奇球星 ==================== */
  function renderPlayers() {
    var players = DataLoader.getPlayers();
    var sorted = players.slice().sort(function (a, b) { return b.goals - a.goals; });
    return '<div class="container"><h2 class="section-title"><span class="icon">⭐</span> 传奇球星</h2><div class="players-grid">'+
      sorted.map(function (p) {
        return '<div class="player-card"><div class="player-header"><span class="player-name">'+p.name+'</span>'+
          '<span class="player-position">'+p.position+'</span></div>'+
          '<div class="player-stats"><div class="pstat"><div class="val">'+p.appearances+'</div><div class="lbl">出场</div></div>'+
          '<div class="pstat"><div class="val">'+p.goals+'</div><div class="lbl">进球</div></div>'+
          '<div class="pstat"><div class="val">'+p.worldCups.length+'</div><div class="lbl">参加世界杯</div></div>'+
          '<div class="pstat"><div class="val">'+p.worldCupGoals+'</div><div class="lbl">世界杯进球</div></div></div>'+
          '<div class="player-cups">参加世界杯：<span>'+p.worldCups.join(', ')+'</span></div>'+
          (p.titles.length?'<div style="font-size:0.75rem;color:#FEDF00;margin-bottom:8px;">'+p.titles.join(' · ')+'</div>':'')+
          '<div class="player-note">'+p.note+'</div></div>';
      }).join('')+'</div></div>';
  }

  /* ==================== 赛程 ==================== */
  function renderSchedule() {
    var matches = DataLoader.getMatches();
    var upcoming = matches.filter(function (m) { return m.status === 'upcoming'; });
    var completed = matches.filter(function (m) { return m.status === 'completed'; }).reverse();
    var html = '<div class="container">';
    if (upcoming.length) {
      html += '<h2 class="section-title"><span class="icon">⏳</span> 即将到来的比赛</h2><div class="schedule-list">';
      upcoming.forEach(function (m) {
        var d = formatDate(m.date);
        html += '<div class="schedule-card upcoming-card"><div class="sdate"><div class="day">'+d.day+'</div><div class="month">'+d.month+'</div></div>'+
          '<div class="sinfo"><div class="steams">🇧🇷 巴西 vs '+m.opponent+'</div><div class="scomp">'+m.competition+'</div>'+
          '<div style="font-size:0.8rem;color:#9CA3AF;">📍 '+m.venue+'</div></div><div class="sscore" style="color:#9CA3AF;">vs</div></div>';
      });
      html += '</div>';
    }
    html += '<h2 class="section-title mt-20"><span class="icon">📋</span> 已完赛</h2><div class="schedule-list">';
    completed.forEach(function (m) {
      var d = formatDate(m.date);
      html += '<div class="schedule-card"><div class="sdate"><div class="day">'+d.day+'</div><div class="month">'+d.month+'</div></div>'+
        '<div class="sinfo"><div class="steams">🇧🇷 巴西 '+m.score+' '+m.opponent+'</div><div class="scomp">'+m.competition+'</div>'+
        '<div style="font-size:0.8rem;color:#9CA3AF;">📍 '+m.venue+'</div></div><div class="sscore">'+m.score+'</div>'+statusBadge(m)+'</div>';
    });
    html += '</div></div>';
    return html;
  }

  /* ==================== 交锋记录 ==================== */
  function renderH2H() {
    var records = DataLoader.getHeadToHead();
    return '<div class="container"><h2 class="section-title"><span class="icon">🤝</span> 世界杯交锋记录</h2>'+
      '<div style="overflow-x:auto;"><table class="h2h-table"><thead><tr>'+
      '<th>对手</th><th>场次</th><th>胜</th><th>平</th><th>负</th><th>进球</th><th>失球</th><th>胜率</th></tr></thead><tbody>'+
      records.map(function (r) {
        var pct = Math.round((r.wins/r.played)*100);
        return '<tr><td style="font-weight:600;">'+r.opponent+'</td><td>'+r.played+'</td>'+
          '<td class="record-win">'+r.wins+'</td><td class="record-draw">'+r.draws+'</td>'+
          '<td class="record-loss">'+r.losses+'</td><td>'+r.goalsFor+'</td><td>'+r.goalsAgainst+'</td>'+
          '<td style="color:'+(pct>=50?'var(--green-light)':'#EF4444')+';font-weight:700;">'+pct+'%</td></tr>';
      }).join('')+'</tbody></table></div></div>';
  }

  /* ==================== 荣誉殿堂 ==================== */
  function renderHonors() {
    var data = DataLoader.getHonors();
    return '<div class="container"><h2 class="section-title"><span class="icon">🏅</span> 荣誉殿堂</h2><div class="honors-grid">'+
      data.honors.map(function (h) {
        return '<div class="honor-card"><div class="h-icon">'+h.icon+'</div><div class="h-title">'+h.title+'</div>'+
          '<div class="h-count">'+h.count+'次</div><div class="h-years">'+h.years.join(' · ')+'</div>'+
          (h.note?'<div style="font-size:0.75rem;color:#9CA3AF;margin-top:4px;">'+h.note+'</div>':'')+'</div>';
      }).join('')+'</div></div>';
  }

  /* ==================== 路由 ==================== */
  var app = document.getElementById('app');
  var currentRoute = null;

  function setPage(html) { app.innerHTML = html; window.scrollTo({ top: 0, behavior: 'smooth' }); }

  var routes = {
    '/home': function () { setPage(renderHome()); },
    '/world-cup': function () { setPage(renderWorldCup()); },
    '/squad': function () { setPage(renderSquad()); },
    '/players': function () { setPage(renderPlayers()); },
    '/schedule': function () { setPage(renderSchedule()); },
    '/h2h': function () { setPage(renderH2H()); },
    '/honors': function () { setPage(renderHonors()); }
  };

  function resolve() {
    var hash = location.hash.slice(1) || '/home';
    // Handle /player/xxx deep links by redirecting to /squad
    if (hash.indexOf('/player/') === 0) { hash = '/squad'; }
    var handler = routes[hash] || routes['/home'];
    if (handler && currentRoute !== hash) {
      currentRoute = hash;
      handler();
      document.querySelectorAll('nav a').forEach(function (link) {
        link.classList.toggle('active', link.getAttribute('href') === '#' + hash);
      });
    }
  }

  window.addEventListener('hashchange', resolve);
  window.addEventListener('load', resolve);

  // 移动端菜单
  document.getElementById('mobileMenuBtn').addEventListener('click', function () {
    document.getElementById('mainNav').classList.toggle('open');
  });
  document.querySelectorAll('nav a').forEach(function (link) {
    link.addEventListener('click', function () { document.getElementById('mainNav').classList.remove('open'); });
  });
})();
