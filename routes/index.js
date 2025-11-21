var express = require('express');
var router = express.Router();

/* GET home page. */
router.get('/', function(req, res, next){
  try {
    req.db.query('SELECT * FROM todos;', (err, results) => {
      if (err) {
        console.error('Error fetching todos:', err);
        return res.status(500).send('Error fetching todos');
      }
      res.render('index', { title: 'My Simple TODO', todos: results });
    });
  } catch (error) {
    console.error('Error fetching items:', error);
    res.status(500).send('Error fetching items');
  }
});

router.post('/create', function (req, res, next) {
    const { task } = req.body;
    try {
      req.db.query('INSERT INTO todos (task) VALUES (?);', [task], (err, results) => {
        if (err) {
          console.error('Error adding todo:', err);
          return res.status(500).send('Error adding todo');
        }
        console.log('Todo added successfully:', results);
        res.redirect('/');
      });
    } catch (error) {
      console.error('Error adding todo:', error);
      res.status(500).send('Error adding todo');
    }
});

router.post('/delete', function (req, res, next) {
    const { id } = req.body;
    try {
      req.db.query('DELETE FROM todos WHERE id = ?;', [id], (err, results) => {
        if (err) {
          console.error('Error deleting todo:', err);
          return res.status(500).send('Error deleting todo');
        }
        console.log('Todo deleted successfully:', results);
        res.redirect('/');
    });
    }catch (error) {
        console.error('Error deleting todo:', error);
        res.status(500).send('Error deleting todo:');
    }
});


router.post('/edit', function (req, res, next) {
  const { id, task } = req.body;
  const trimmedTask = (task || '').trim();

  if (!trimmedTask) {
    console.log('Attempted to update task to blank text');
    return res.redirect('/');
  }

  try {
    req.db.query(
      'UPDATE todos SET task = ? WHERE id = ?;',
      [trimmedTask, id],
      (err, results) => {
        if (err) {
          console.error('Error updating todo:', err);
          return res.status(500).send('Error updating todo');
        }
        console.log('Todo updated successfully:', results);
        res.redirect('/');
      }
    );
  } catch (error) {
    console.error('Error updating todo:', error);
    res.status(500).send('Error updating todo');
  }
});

router.post('/toggle', function (req, res, next) {
  const { id } = req.body;

  try {
    req.db.query(
      'SELECT completed FROM todos WHERE id = ?;',
      [id],
      (err, results) => {
        if (err || results.length === 0) {
          console.error('Error fetching completed value:', err);
          return res.redirect('/');
        }

        const currentCompleted = results[0].completed;
        const newCompleted = currentCompleted > 0 ? 0 : 1;

        req.db.query(
          'UPDATE todos SET completed = ? WHERE id = ?;',
          [newCompleted, id],
          (err2, results2) => {
            if (err2) {
              console.error('Error updating todo completed value:', err2);
              return res.status(500).send('Error updating todo completed value');
            }
            console.log('Todo completed toggled successfully!:', results2);
            res.redirect('/');
          }
        );
      }
    );
  } catch (error) {
    console.error('Error todo completed:', error);
    res.status(500).send('Error todo completed');
  }
});



module.exports = router;