function getTodayKey() {
  var d = new Date();
  var year = d.getFullYear();
  var month = ('0' + (d.getMonth() + 1)).slice(-2);
  var day = ('0' + d.getDate()).slice(-2);
  return year + '-' + month + '-' + day;
}

function getYesterdayKey() {
  var d = new Date(Date.now() - 86400000);
  var year = d.getFullYear();
  var month = ('0' + (d.getMonth() + 1)).slice(-2);
  var day = ('0' + d.getDate()).slice(-2);
  return year + '-' + month + '-' + day;
}

function formatTime(ms) {
  var totalSeconds = Math.floor((ms || 0) / 1000);
  var hours = Math.floor(totalSeconds / 3600);
  var minutes = Math.floor((totalSeconds % 3600) / 60);
  var seconds = totalSeconds % 60;

  if (hours > 0) {
    return hours + 'h ' + minutes + 'm';
  }
  if (minutes > 0) {
    return minutes + 'm ' + seconds + 's';
  }
  return seconds + 's';
}

function saveMs(deltaMs) {
  if (!deltaMs || deltaMs <= 0) return;

  var stats = myspoti.storage.get('daily_stats') || {};
  var today = getTodayKey();
  stats[today] = (stats[today] || 0) + deltaMs;

  var keys = Object.keys(stats).sort();
  if (keys.length > 7) {
    delete stats[keys[0]];
  }

  var totalMs = (myspoti.storage.get('all_time_ms') || 0) + deltaMs;

  myspoti.storage.set('daily_stats', stats);
  myspoti.storage.set('all_time_ms', totalMs);
  myspoti.ui.refresh('home');
}

var lastTrackUri = null;
var lastPlayedMs = 0;

myspoti.on('playback', function (e) {
  if (!e || !e.track) return;

  if (e.type === 'start') {
    lastTrackUri = e.track.uri;
    lastPlayedMs = e.playedMs || 0;
    return;
  }

  if (e.track.uri === lastTrackUri) {
    var currentPlayed = e.playedMs || 0;
    var delta = currentPlayed - lastPlayedMs;
    if (delta > 0) {
      saveMs(delta);
    }
    lastPlayedMs = currentPlayed;
  } else {
    lastTrackUri = e.track.uri;
    lastPlayedMs = e.playedMs || 0;
  }
});

myspoti.provide('home', function () {
  var stats = myspoti.storage.get('daily_stats') || {};
  var todayMs = stats[getTodayKey()] || 0;
  var yesterdayMs = stats[getYesterdayKey()] || 0;
  var totalMs = myspoti.storage.get('all_time_ms') || todayMs;

  return [
    {
      type: 'section',
      title: 'Your Listening Activity',
      subtitle: '● LIVE SESSION TRACKER',
      blocks: [
        {
          type: 'text',
          style: 'headline',
          text: '🎧  ' + formatTime(todayMs) + '  ·  TODAY'
        },
        {
          type: 'text',
          style: 'body',
          text: '⏮  Yesterday:  ' + formatTime(yesterdayMs)
        },
        {
          type: 'text',
          style: 'caption',
          text: '♾️  All-time total:  ' + formatTime(totalMs)
        }
      ]
    }
  ];
});
